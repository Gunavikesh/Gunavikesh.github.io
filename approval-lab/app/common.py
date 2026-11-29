import os
from contextlib import asynccontextmanager

import jwt
import psycopg
from fastapi import FastAPI, Header, HTTPException, Request, Response
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest
from psycopg.rows import dict_row

SECRET = os.environ["JWT_SECRET"]
if len(SECRET) < 32:
    raise RuntimeError("JWT_SECRET must contain at least 32 characters")

RESPONSES = Counter("api_responses_total", "HTTP responses", ["status"])


def identity(authorization: str = Header(default="")):
    try:
        scheme, token = authorization.split()
        if scheme.lower() != "bearer":
            raise ValueError("Expected bearer token")
        return jwt.decode(token, SECRET, algorithms=["HS256"], audience="approval-lab",
                          options={"require": ["sub", "role", "exp"]})
    except (ValueError, jwt.InvalidTokenError):
        raise HTTPException(401, "Sign in to continue") from None


def database():
    return psycopg.connect(os.environ["DATABASE_URL"], row_factory=dict_row, connect_timeout=3)


def service(name, schema=""):
    @asynccontextmanager
    async def lifespan(_):
        if schema:
            with database() as conn:
                conn.execute(schema)
        yield

    api = FastAPI(title=name, lifespan=lifespan)

    @api.middleware("http")
    async def count(request: Request, call_next):
        response = await call_next(request)
        RESPONSES.labels(str(response.status_code)).inc()
        return response

    @api.get("/health")
    def health():
        if schema:
            with database() as conn:
                conn.execute("SELECT 1")
        return {"status": "ok"}

    @api.get("/metrics", include_in_schema=False)
    def metrics():
        return Response(generate_latest(), headers={"Content-Type": CONTENT_TYPE_LATEST})

    return api
