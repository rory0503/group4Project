from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DB_USER = "root" # change this to your MySQL username
DB_PASSWORD = "Oreo 2134" # change this to your MySQL password
DB_HOST = "localhost"
DB_PORT = "3306"
DB_NAME = "green_ai"

DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}"
    f"@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

# FastAPI database dependency
def getDatabase():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()