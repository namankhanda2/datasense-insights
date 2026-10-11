"""SQLite database setup with clearly labeled SAMPLE seed data."""
import os
import random
import sqlite3
from datetime import date, timedelta
from pathlib import Path

DEFAULT_DB = Path(__file__).resolve().parent.parent / "datasense_sample.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY,
    order_date TEXT NOT NULL,        -- ISO date YYYY-MM-DD
    product_name TEXT NOT NULL,
    category TEXT NOT NULL,
    region TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    revenue REAL NOT NULL,
    profit REAL NOT NULL,
    is_sample INTEGER NOT NULL DEFAULT 1  -- 1 = seeded sample data
);
"""

SCHEMA_DESCRIPTION = (
    "Table sales(id INTEGER, order_date TEXT 'YYYY-MM-DD', product_name TEXT, category TEXT, "
    "region TEXT, quantity INTEGER, revenue REAL, profit REAL, is_sample INTEGER). "
    "Each row is one order. Categories: Electronics, Clothing, Home & Living, Sports, Books. "
    "Regions: North America, Europe, Asia Pacific, Latin America."
)

PRODUCTS = {
    "Electronics": [("Wireless Pro Headphones", 199), ("Ultra HD Monitor", 349), ("Smart Fitness Watch", 139), ("Bluetooth Speaker", 79)],
    "Clothing": [("Everyday Cotton Hoodie", 59), ("Running Jacket", 89), ("Denim Jeans", 69)],
    "Home & Living": [("Ergonomic Office Chair", 199), ("Ceramic Cookware Set", 129), ("LED Desk Lamp", 45)],
    "Sports": [("Yoga Mat Pro", 49), ("Adjustable Dumbbells", 159), ("Trail Running Shoes", 119)],
    "Books": [("Data Science Handbook", 39), ("Business Strategy Guide", 29), ("Modern Fiction Bundle", 24)],
}
REGIONS = [("North America", 0.42), ("Europe", 0.30), ("Asia Pacific", 0.20), ("Latin America", 0.08)]


def db_path() -> str:
    return os.getenv("DATABASE_PATH", str(DEFAULT_DB))


def connect(path: str | None = None, readonly: bool = False) -> sqlite3.Connection:
    p = path or db_path()
    if readonly:
        conn = sqlite3.connect(f"file:{p}?mode=ro", uri=True)
    else:
        conn = sqlite3.connect(p)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(path: str | None = None, rows: int = 4000, seed: int = 42) -> None:
    conn = connect(path)
    conn.executescript(SCHEMA)
    if conn.execute("SELECT COUNT(*) FROM sales").fetchone()[0] == 0:
        rng = random.Random(seed)
        start = date(2025, 1, 1)
        records = []
        for _ in range(rows):
            d = start + timedelta(days=rng.randint(0, 364))
            # gentle growth through the year
            if rng.random() > 0.55 + d.month * 0.03:
                d = start + timedelta(days=rng.randint(180, 364))
            category = rng.choices(list(PRODUCTS), weights=[38, 25, 20, 11, 6])[0]
            name, price = rng.choice(PRODUCTS[category])
            region = rng.choices([r for r, _ in REGIONS], weights=[w for _, w in REGIONS])[0]
            qty = rng.randint(1, 4)
            revenue = round(price * qty * rng.uniform(0.9, 1.05), 2)
            profit = round(revenue * rng.uniform(0.18, 0.32), 2)
            records.append((d.isoformat(), name, category, region, qty, revenue, profit))
        conn.executemany(
            "INSERT INTO sales (order_date, product_name, category, region, quantity, revenue, profit, is_sample) VALUES (?,?,?,?,?,?,?,1)",
            records,
        )
        conn.commit()
    conn.close()
