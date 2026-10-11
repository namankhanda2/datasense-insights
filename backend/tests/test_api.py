import pytest
from fastapi.testclient import TestClient

from app import groq_client, main
from app.sql_validator import UnsafeSQLError, validate_sql


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("DATABASE_PATH", str(tmp_path / "test.db"))
    with TestClient(main.app) as c:
        yield c


def test_health(client, monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok" and body["ai_configured"] is False and body["data"] == "sample"


def test_health_ignores_placeholder_key(client, monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "your_groq_api_key_here")
    assert client.get("/health").json()["ai_configured"] is False


@pytest.mark.parametrize("origin", [
    "https://datasense-insights.vercel.app",
    "https://id-preview--1234.lovable.app",
    "http://localhost:8080",
])
def test_cors_allows_production_and_local_origins(client, origin):
    r = client.get("/health", headers={"Origin": origin})
    assert r.headers.get("access-control-allow-origin") == origin


def test_overview(client):
    d = client.get("/api/analytics/overview").json()
    assert d["source"] == "sample"
    assert d["kpis"]["total_orders"] > 0
    assert len(d["monthly"]) == 12 and len(d["top_products"]) == 5 and len(d["regions"]) == 4


def test_categories(client):
    d = client.get("/api/analytics/categories").json()
    assert len(d["categories"]) == 5


def test_chat_without_key(client, monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    assert client.post("/api/chat", json={"question": "Top products?"}).status_code == 503


def test_chat_rejects_placeholder_key(client, monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "your_groq_api_key_here")
    assert client.post("/api/chat", json={"question": "Top products?"}).status_code == 503


def test_chat_runs_validated_sql(client, monkeypatch):
    # Stub only the network call to test the pipeline; no fake output reaches users.
    monkeypatch.setattr(groq_client, "question_to_sql", lambda q: "SELECT region, SUM(revenue) AS revenue FROM sales GROUP BY region")
    monkeypatch.setattr(groq_client, "explain", lambda q, s, r: "stub")
    d = client.post("/api/chat", json={"question": "Compare regions"}).json()
    assert len(d["rows"]) == 4 and "LIMIT" in d["sql"]


def test_chat_rejects_destructive(client, monkeypatch):
    monkeypatch.setattr(groq_client, "question_to_sql", lambda q: "DROP TABLE sales")
    assert client.post("/api/chat", json={"question": "delete everything"}).status_code == 422


@pytest.mark.parametrize("sql", [
    "DELETE FROM sales", "SELECT * FROM sales; DROP TABLE sales", "SELECT * FROM users",
    "UPDATE sales SET revenue=0", "SELECT * FROM sales -- x", "PRAGMA table_info(sales)", "",
    "SELECT * FROM sqlite_master",
])
def test_validator_rejects(sql):
    with pytest.raises(UnsafeSQLError):
        validate_sql(sql)


def test_validator_accepts_and_limits():
    assert validate_sql("SELECT * FROM sales").endswith("LIMIT 200")
    assert validate_sql("SELECT * FROM sales LIMIT 5000").endswith("LIMIT 200")
    assert validate_sql("SELECT * FROM sales WHERE category = 'a;b'").endswith("LIMIT 200")
    assert "WITH" in validate_sql("WITH t AS (SELECT * FROM sales) SELECT * FROM t")
