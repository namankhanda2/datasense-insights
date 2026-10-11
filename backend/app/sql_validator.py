"""Validate AI-generated SQL: single read-only SELECT against approved tables, with a row limit."""
import re

APPROVED_TABLES = {"sales"}
MAX_ROWS = 200

FORBIDDEN = re.compile(
    r"\b(insert|update|delete|drop|alter|create|replace|truncate|attach|detach|pragma|vacuum|reindex|grant|revoke|exec|execute|merge|upsert|load_extension)\b",
    re.IGNORECASE,
)


class UnsafeSQLError(ValueError):
    pass


def _strip_strings(sql: str) -> str:
    return re.sub(r"'(?:[^']|'')*'", "''", sql)


def validate_sql(sql: str, max_rows: int = MAX_ROWS) -> str:
    if not sql or not sql.strip():
        raise UnsafeSQLError("Empty query.")
    cleaned = sql.strip().strip("`")
    cleaned = re.sub(r"^sql\s*", "", cleaned, flags=re.IGNORECASE).strip()
    if "--" in cleaned or "/*" in cleaned:
        raise UnsafeSQLError("SQL comments are not allowed.")
    cleaned = cleaned.rstrip().rstrip(";").strip()
    body = _strip_strings(cleaned)
    if ";" in body:
        raise UnsafeSQLError("Multiple statements are not allowed.")
    if not re.match(r"^(select|with)\b", body, re.IGNORECASE):
        raise UnsafeSQLError("Only SELECT queries are allowed.")
    if FORBIDDEN.search(body):
        raise UnsafeSQLError("Query contains a forbidden keyword.")
    cte_names = {m.lower() for m in re.findall(r"(?:with|,)\s*(\w+)\s+as\s*\(", body, re.IGNORECASE)}
    tables = {t.lower() for t in re.findall(r"\b(?:from|join)\s+([A-Za-z_][\w.]*)", body, re.IGNORECASE)}
    if not tables:
        raise UnsafeSQLError("Query must read from an approved table.")
    unknown = tables - APPROVED_TABLES - cte_names
    if unknown:
        raise UnsafeSQLError(f"Table not allowed: {', '.join(sorted(unknown))}.")
    m = re.search(r"\blimit\s+(\d+)\s*$", body, re.IGNORECASE)
    if m:
        if int(m.group(1)) > max_rows:
            cleaned = cleaned[: m.start()] + f"LIMIT {max_rows}"
    else:
        cleaned = f"{cleaned}\nLIMIT {max_rows}"
    return cleaned
