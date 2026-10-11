# DataSense Insights

Build a professional AI-powered business analytics dashboard named DataSense AI using React, TypeScript, and Tailwind CSS.

Design a polished, responsive enterprise dashboard with the following sections:

Sidebar navigation: Overview, Ask Your Data, SQL Explorer, Sales Reports, and Settings.

KPI cards: Total Revenue, Total Profit, Total Orders, and Average Order Value.

A monthly revenue line chart and a category-wise sales bar chart.

A natural-language question input with a prominent "Analyze" button.

A SQL query viewer with syntax highlighting and a Copy SQL button.

A results table with sorting and filtering.

Example questions:

Which product category generated the highest revenue?

Show monthly sales trends.

Which are the top five products by revenue?

Compare sales across regions.

Use a modern dark navy and white visual theme with clear typography, subtle borders, and attractive charts.

Use realistic sample sales data only for the initial UI demonstration. Keep components modular and reusable.

Do not add a backend, authentication, Supabase, or pretend AI functionality. Clearly separate sample data from future live API results. The project will connect to a Python FastAPI backend later.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5c3c93da-9ab8-4d22-928d-5000a28d5610).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js, npm, and Python 3.11+ — [install Node with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

Frontend (sample KPIs/charts until `VITE_API_BASE_URL` is set):

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
cp .env.example .env.local
npm run dev
```

FastAPI backend (SQLite sample database; Groq key stays on the server):

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# put your real Groq key in GROQ_API_KEY
uvicorn app.main:app --reload --port 8000
```

With both running, the dashboard loads KPIs/charts from `/api/analytics/*` and live questions from `POST /api/chat`.

```sh
npm test
cd backend && python -m pytest -q
```
