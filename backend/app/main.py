import os
import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import groq_client
from .database import connect, init_db
from .sql_validator import UnsafeSQLError, validate_sql

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

DATA_LABEL = "sample"  # seeded sample data, not real business records


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="DataSense AI API", lifespan=lifespan)
origins = [
    o.strip()
    for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8080,http://localhost:5173,http://127.0.0.1:8080,http://127.0.0.1:5173",
    ).split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.(lovable|vercel)\.app|http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


def query(sql: str, params: tuple = ()) -> list[dict]:
    conn = connect(readonly=True)
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()


@app.get("/health")
def health():
    return {"status": "ok", "ai_configured": groq_client.is_configured(), "data": DATA_LABEL}


@app.get("/api/analytics/overview")
def overview():
    kpis = query("SELECT ROUND(SUM(revenue),2) AS total_revenue, ROUND(SUM(profit),2) AS total_profit, COUNT(*) AS total_orders, ROUND(SUM(revenue)*1.0/COUNT(*),2) AS average_order_value FROM sales")[0]
    monthly = query("SELECT strftime('%Y-%m', order_date) AS month, ROUND(SUM(revenue),2) AS revenue, ROUND(SUM(profit),2) AS profit, COUNT(*) AS orders FROM sales GROUP BY month ORDER BY month")
    top_products = query("SELECT product_name, category, ROUND(SUM(revenue),2) AS revenue, COUNT(*) AS orders FROM sales GROUP BY product_name, category ORDER BY revenue DESC LIMIT 5")
    regions = query("SELECT region, ROUND(SUM(revenue),2) AS revenue, ROUND(SUM(profit),2) AS profit, COUNT(*) AS orders FROM sales GROUP BY region ORDER BY revenue DESC")
    return {"source": DATA_LABEL, "kpis": kpis, "monthly": monthly, "top_products": top_products, "regions": regions}


@app.get("/api/analytics/categories")
def categories():
    rows = query("SELECT category, ROUND(SUM(revenue),2) AS revenue, ROUND(SUM(profit),2) AS profit, COUNT(*) AS orders FROM sales GROUP BY category ORDER BY revenue DESC")
    return {"source": DATA_LABEL, "categories": rows}


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


@app.post("/api/chat")
def chat(req: ChatRequest):
    try:
        raw_sql = groq_client.question_to_sql(req.question)
    except groq_client.AIUnavailableError as e:
        raise HTTPException(503, str(e))
    try:
        sql = validate_sql(raw_sql)
    except UnsafeSQLError as e:
        raise HTTPException(422, f"Generated SQL was rejected: {e}")
    try:
        rows = query(sql)
    except sqlite3.Error as e:
        raise HTTPException(422, f"Generated SQL failed to run: {e}")
    columns = list(rows[0].keys()) if rows else []
    try:
        explanation = groq_client.explain(req.question, sql, rows)
    except groq_client.AIUnavailableError:
        explanation = ""
    return {"source": DATA_LABEL, "question": req.question, "sql": sql, "columns": columns, "rows": rows, "explanation": explanation}
