# DataSense AI — FastAPI backend

SQLite + Groq. All seeded rows are **sample data** (`is_sample = 1`) and every response carries `"source": "sample"`.

## Setup
```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env           # then put your Groq key in GROQ_API_KEY
uvicorn app.main:app --reload --port 8000
```
The database `datasense_sample.db` is created and seeded on first start.

## Test
```sh
cd backend && python -m pytest -q
```

## Endpoints
- `GET /health`
- `GET /api/analytics/overview` — KPIs, monthly revenue, top 5 products, regions
- `GET /api/analytics/categories`
- `POST /api/chat` `{"question": "..."}` → `{sql, columns, rows, explanation}`; 503 if Groq is not configured, 422 if the generated SQL is rejected.

## Safety
Generated SQL must be a single `SELECT`/`WITH` statement over the `sales` table, no comments or write keywords, and is capped at 200 rows. Queries run on a read-only SQLite connection.

`GET /health` includes `ai_configured` (true only when a real `GROQ_API_KEY` is set). The key is never returned to the client.

## Frontend
Set `VITE_API_BASE_URL=http://localhost:8000` for the frontend. Without it the dashboard shows only labeled sample results.
