import os
from datetime import datetime, timezone
from typing import Generator

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import Boolean, DateTime, String, Text, UniqueConstraint, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./prepstack.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {},
    pool_pre_ping=True,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


class Progress(Base):
    __tablename__ = "progress"
    __table_args__ = (UniqueConstraint("user_id", "item_id", name="uq_progress_user_item"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str] = mapped_column(String(80), index=True)
    item_id: Mapped[str] = mapped_column(String(120))
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Note(Base):
    __tablename__ = "notes"
    __table_args__ = (UniqueConstraint("user_id", "item_id", name="uq_note_user_item"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str] = mapped_column(String(80), index=True)
    item_id: Mapped[str] = mapped_column(String(120))
    content: Mapped[str] = mapped_column(Text, default="")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PrepStack API",
    version="1.0.0",
    description="Progress and notes API for the PrepStack learning workspace.",
)
origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "*").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if origins == ["*"] else origins,
    allow_credentials=False,
    allow_methods=["GET", "PUT", "OPTIONS"],
    allow_headers=["*"],
)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def current_user(x_user_id: str = Header(default="guest", alias="X-User-Id")) -> str:
    # Anonymous browser identity for the starter release; replace with authenticated
    # account identity before storing sensitive or cross-device personal information.
    if not x_user_id or len(x_user_id) > 80:
        raise HTTPException(status_code=400, detail="Invalid user identifier")
    return x_user_id


class ProgressUpdate(BaseModel):
    completed: bool


class NoteUpdate(BaseModel):
    content: str = Field(max_length=20000)


@app.get("/")
def root():
    return {"name": "PrepStack API", "docs": "/docs", "health": "/api/health"}


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "prepstack-api"}


@app.get("/api/workspace")
def get_workspace(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    """Return all user workspace state in one request for every React page."""
    progress_rows = db.scalars(select(Progress).where(Progress.user_id == user_id)).all()
    note_rows = db.scalars(select(Note).where(Note.user_id == user_id)).all()
    return {
        "done": {row.item_id: row.completed for row in progress_rows},
        "notes": {row.item_id: row.content for row in note_rows},
    }


@app.get("/api/progress")
def get_progress(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Progress).where(Progress.user_id == user_id)).all()
    return {"done": {row.item_id: row.completed for row in rows}}


@app.put("/api/progress/{item_id}")
def update_progress(
    item_id: str,
    payload: ProgressUpdate,
    user_id: str = Depends(current_user),
    db: Session = Depends(get_db),
):
    if len(item_id) > 120:
        raise HTTPException(status_code=400, detail="Item identifier is too long")
    row = db.scalar(select(Progress).where(Progress.user_id == user_id, Progress.item_id == item_id))
    if row is None:
        row = Progress(user_id=user_id, item_id=item_id, completed=payload.completed)
        db.add(row)
    else:
        row.completed = payload.completed
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"item_id": item_id, "completed": row.completed}


@app.get("/api/notes")
def get_notes(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Note).where(Note.user_id == user_id)).all()
    return {"notes": {row.item_id: row.content for row in rows}}


@app.put("/api/notes/{item_id}")
def update_note(
    item_id: str,
    payload: NoteUpdate,
    user_id: str = Depends(current_user),
    db: Session = Depends(get_db),
):
    if len(item_id) > 120:
        raise HTTPException(status_code=400, detail="Item identifier is too long")
    row = db.scalar(select(Note).where(Note.user_id == user_id, Note.item_id == item_id))
    if row is None:
        row = Note(user_id=user_id, item_id=item_id, content=payload.content)
        db.add(row)
    else:
        row.content = payload.content
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"item_id": item_id, "saved": True}
