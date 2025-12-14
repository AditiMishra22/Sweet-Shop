from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()

# ---------------------------------------
# Database URL
# ---------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. Please configure it in your .env file."
    )

# ---------------------------------------
# SQLAlchemy Engine
# ---------------------------------------
connect_args = {}
if "neon.tech" in DATABASE_URL:
    connect_args = {"sslmode": "require"}

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args=connect_args
)

# ---------------------------------------
# Session Local
# ---------------------------------------
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# ---------------------------------------
# Base Model
# ---------------------------------------
Base = declarative_base()

# ---------------------------------------
# Dependency
# ---------------------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
