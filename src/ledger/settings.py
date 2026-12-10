"""Settings read from environment variables, so the same code runs on a laptop
and in containers."""

import os

# Where the data is: a SQLite file by default, PostgreSQL in Docker Compose.
# SQLAlchemy 2.1 opens postgresql:// URLs with psycopg 3.
DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///ledger.db")

# Origins allowed to call the API from a browser, separated by commas.
_DEFAULT_ORIGINS = "http://localhost:5500,http://127.0.0.1:5500"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", _DEFAULT_ORIGINS).split(",")
    if origin.strip()
]
