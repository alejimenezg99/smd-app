"""Settings read from environment variables, so the same code runs on a laptop
and in containers."""

import os

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///ledger.db")

# SQLAlchemy reads "postgresql://" as the psycopg2 driver. This project uses
# psycopg 3, whose name is "postgresql+psycopg".
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

# Origins allowed to call the API from a browser, separated by commas.
_DEFAULT_ORIGINS = "http://localhost:5500,http://127.0.0.1:5500"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get("CORS_ORIGINS", _DEFAULT_ORIGINS).split(",")
    if origin.strip()
]
