import os
import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base

logger = logging.getLogger(__name__)

SQLITE_FALLBACK_URL = "sqlite:///./phytopharm.db"

def _normalize_database_url(raw_url: str) -> str:
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    if url.startswith("postgresql://") and "sslmode=" not in url:
        separator = "&" if "?" in url else "?"
        url = f"{url}{separator}sslmode=require"
    return url

def _create_resilient_engine():
    raw_url = os.getenv("DATABASE_URL", "").strip()
    if raw_url.startswith(("postgresql://", "postgres://")):
        pg_url = _normalize_database_url(raw_url)
        try:
            pg_engine = create_engine(
                pg_url,
                pool_pre_ping=True,
                pool_size=5,
                max_overflow=10,
                connect_args={"connect_timeout": 5},
            )
            with pg_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected to PostgreSQL/Supabase database.")
            return pg_engine, "postgresql"
        except Exception as exc:
            logger.warning("PostgreSQL unavailable (%s); falling back to local SQLite.", exc)

    sqlite_url = raw_url if raw_url.startswith("sqlite:///") else SQLITE_FALLBACK_URL
    sqlite_engine = create_engine(
        sqlite_url,
        connect_args={"check_same_thread": False},
    )
    return sqlite_engine, "sqlite"

engine, DB_BACKEND = _create_resilient_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
