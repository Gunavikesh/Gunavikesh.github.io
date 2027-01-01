import logging
import os
import uuid
from datetime import datetime, timezone
from typing import Generator

import jwt
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from jwt import PyJWKClient
from pydantic import BaseModel, Field
from sqlalchemy import Boolean, DateTime, String, Text, UniqueConstraint, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

logger = logging.getLogger("prepstack.api")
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
    user_id: Mapped[str] = mapped_column(String(255), index=True)
    item_id: Mapped[str] = mapped_column(String(120))
    completed: Mapped[bool] = mapped_column(Boolean, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Note(Base):
    __tablename__ = "notes"
    __table_args__ = (UniqueConstraint("user_id", "item_id", name="uq_note_user_item"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[str] = mapped_column(String(255), index=True)
    item_id: Mapped[str] = mapped_column(String(120))
    content: Mapped[str] = mapped_column(Text, default="")
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


# Keep startup compatible with existing deployments. New schema changes are managed by Alembic.
if os.getenv("PREPSTACK_AUTO_CREATE_SCHEMA", "false").lower() == "true":
    Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="PrepStack API",
    version="2.0.0",
    description="Authenticated progress and notes API for the PrepStack learning workspace.",
)
origins = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "PUT", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


_jwks_client = None


def current_user(authorization: str | None = Header(default=None, alias="Authorization")) -> str:
    """Resolve identity only from a verified JWT; never trust caller-supplied user IDs."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Bearer access token required")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Bearer access token required")

    issuer = os.getenv("JWT_ISSUER")
    audience = os.getenv("JWT_AUDIENCE")
    jwks_url = os.getenv("JWT_JWKS_URL")
    secret = os.getenv("JWT_HS256_SECRET")
    algorithms = ["HS256"] if secret else ["RS256", "ES256"]
    if not issuer or not audience or not (secret or jwks_url):
        raise HTTPException(status_code=503, detail="Authentication provider is not configured")
    try:
        if secret:
            claims = jwt.decode(token, secret, algorithms=algorithms, issuer=issuer, audience=audience,
                                options={"require": ["exp", "sub", "iss", "aud"]})
        elif jwks_url:
            global _jwks_client
            if _jwks_client is None:
                _jwks_client = PyJWKClient(jwks_url, cache_keys=True)
            signing_key = _jwks_client.get_signing_key_from_jwt(token)
            claims = jwt.decode(token, signing_key.key, algorithms=algorithms, issuer=issuer, audience=audience,
                                options={"require": ["exp", "sub", "iss", "aud"]})
        else:
            logger.error("JWT authentication is not configured")
            raise HTTPException(status_code=503, detail="Authentication provider is not configured")
    except HTTPException:
        raise
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired access token") from exc
    except Exception as exc:
        logger.exception("Token verification failed")
        raise HTTPException(status_code=401, detail="Unable to verify access token") from exc

    subject = claims.get("sub")
    if not isinstance(subject, str) or not subject or len(subject) > 255:
        raise HTTPException(status_code=401, detail="Token subject is invalid")
    return subject


@app.middleware("http")
async def request_context(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


class ProgressUpdate(BaseModel):
    completed: bool


class NoteUpdate(BaseModel):
    content: str = Field(max_length=20000)


@app.get("/")
def root():
    return {"name": "PrepStack API", "version": app.version, "docs": "/docs", "health": "/api/health"}


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "prepstack-api", "version": app.version}


@app.get("/api/v1/workspace")
@app.get("/api/workspace", include_in_schema=False)
def get_workspace(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    progress_rows = db.scalars(select(Progress).where(Progress.user_id == user_id)).all()
    note_rows = db.scalars(select(Note).where(Note.user_id == user_id)).all()
    return {"done": {row.item_id: row.completed for row in progress_rows},
            "notes": {row.item_id: row.content for row in note_rows}}


@app.get("/api/v1/progress")
@app.get("/api/progress", include_in_schema=False)
def get_progress(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Progress).where(Progress.user_id == user_id)).all()
    return {"done": {row.item_id: row.completed for row in rows}}


@app.put("/api/v1/progress/{item_id}")
@app.put("/api/progress/{item_id}", include_in_schema=False)
def update_progress(item_id: str, payload: ProgressUpdate, user_id: str = Depends(current_user),
                    db: Session = Depends(get_db)):
    if not item_id or len(item_id) > 120:
        raise HTTPException(status_code=400, detail="Invalid item identifier")
    row = db.scalar(select(Progress).where(Progress.user_id == user_id, Progress.item_id == item_id))
    if row is None:
        row = Progress(user_id=user_id, item_id=item_id, completed=payload.completed)
        db.add(row)
    else:
        row.completed = payload.completed
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"item_id": item_id, "completed": row.completed}


@app.get("/api/v1/notes")
@app.get("/api/notes", include_in_schema=False)
def get_notes(user_id: str = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(select(Note).where(Note.user_id == user_id)).all()
    return {"notes": {row.item_id: row.content for row in rows}}


@app.put("/api/v1/notes/{item_id}")
@app.put("/api/notes/{item_id}", include_in_schema=False)
def update_note(item_id: str, payload: NoteUpdate, user_id: str = Depends(current_user),
                db: Session = Depends(get_db)):
    if not item_id or len(item_id) > 120:
        raise HTTPException(status_code=400, detail="Invalid item identifier")
    row = db.scalar(select(Note).where(Note.user_id == user_id, Note.item_id == item_id))
    if row is None:
        row = Note(user_id=user_id, item_id=item_id, content=payload.content)
        db.add(row)
    else:
        row.content = payload.content
        row.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"item_id": item_id, "saved": True}
