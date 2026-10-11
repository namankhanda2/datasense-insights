"""Groq integration (server-side only). Reads GROQ_API_KEY from the environment."""
import json
import os

import httpx

from .database import SCHEMA_DESCRIPTION

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


class AIUnavailableError(RuntimeError):
    pass


PLACEHOLDER_KEYS = {"", "your_groq_api_key_here"}


def _model() -> str:
    return os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")


def is_configured() -> bool:
    key = (os.getenv("GROQ_API_KEY") or "").strip()
    return key not in PLACEHOLDER_KEYS


def _api_key() -> str:
    key = (os.getenv("GROQ_API_KEY") or "").strip()
    if key in PLACEHOLDER_KEYS:
        raise AIUnavailableError("GROQ_API_KEY is not configured on the backend.")
    return key


def _call(messages: list[dict], json_mode: bool = False) -> str:
    key = _api_key()
    payload: dict = {"model": _model(), "messages": messages, "temperature": 0}
    if json_mode:
        payload["response_format"] = {"type": "json_object"}
    try:
        r = httpx.post(GROQ_URL, headers={"Authorization": f"Bearer {key}"}, json=payload, timeout=30)
    except httpx.HTTPError as e:
        raise AIUnavailableError(f"Could not reach Groq: {e}") from e
    if r.status_code != 200:
        raise AIUnavailableError(f"Groq returned {r.status_code}: {r.text[:200]}")
    return r.json()["choices"][0]["message"]["content"]


def question_to_sql(question: str) -> str:
    content = _call(
        [
            {
                "role": "system",
                "content": "You convert business questions into a single SQLite SELECT query. "
                f"Schema: {SCHEMA_DESCRIPTION} Use only the sales table. Never modify data. "
                'Respond as json: {"sql": "..."}',
            },
            {"role": "user", "content": question},
        ],
        json_mode=True,
    )
    try:
        return json.loads(content)["sql"]
    except (json.JSONDecodeError, KeyError) as e:
        raise AIUnavailableError("Groq did not return a SQL query.") from e


def explain(question: str, sql: str, rows: list[dict]) -> str:
    return _call(
        [
            {"role": "system", "content": "Explain query results for a business user in 2-3 concise sentences. The data is a seeded sample dataset; do not invent numbers not in the results."},
            {"role": "user", "content": f"Question: {question}\nSQL: {sql}\nResults (first 20 rows): {json.dumps(rows[:20])}"},
        ]
    ).strip()
