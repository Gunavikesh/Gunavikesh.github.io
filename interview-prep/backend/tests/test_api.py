import os
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ.setdefault("PREPSTACK_AUTO_CREATE_SCHEMA", "false")
from app import main


@pytest.fixture()
def client(monkeypatch):
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    main.Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)

    def override_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    main.app.dependency_overrides[main.get_db] = override_db
    monkeypatch.setenv("JWT_HS256_SECRET", "test-only-secret-with-enough-entropy")
    monkeypatch.setenv("JWT_ISSUER", "https://issuer.example.test/")
    monkeypatch.setenv("JWT_AUDIENCE", "prepstack-api")
    monkeypatch.delenv("JWT_JWKS_URL", raising=False)
    with TestClient(main.app) as test_client:
        yield test_client
    main.app.dependency_overrides.clear()
    main.Base.metadata.drop_all(engine)
    engine.dispose()


def make_token(subject: str, expired: bool = False) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode(
        {
            "sub": subject,
            "iss": "https://issuer.example.test/",
            "aud": "prepstack-api",
            "iat": now,
            "exp": now - timedelta(minutes=1) if expired else now + timedelta(minutes=10),
        },
        "test-only-secret-with-enough-entropy",
        algorithm="HS256",
    )


def test_workspace_rejects_caller_controlled_identity(client):
    response = client.get("/api/v1/workspace", headers={"X-User-Id": "victim"})
    assert response.status_code == 401


def test_workspace_requires_valid_bearer_token(client):
    response = client.get("/api/v1/workspace", headers={"Authorization": "Bearer invalid"})
    assert response.status_code == 401


def test_expired_token_is_rejected(client):
    response = client.get(
        "/api/v1/workspace",
        headers={"Authorization": f"Bearer {make_token('alice', expired=True)}"},
    )
    assert response.status_code == 401


def test_progress_and_notes_are_scoped_to_verified_subject(client):
    alice = {"Authorization": f"Bearer {make_token('alice')}"}
    bob = {"Authorization": f"Bearer {make_token('bob')}"}
    saved = client.put("/api/v1/progress/l42", json={"completed": True}, headers=alice)
    assert saved.status_code == 200
    client.put("/api/v1/notes/l42", json={"content": "private note"}, headers=alice)

    alice_workspace = client.get("/api/v1/workspace", headers=alice).json()
    bob_workspace = client.get("/api/v1/workspace", headers=bob).json()
    assert alice_workspace["done"]["l42"] is True
    assert alice_workspace["notes"]["l42"] == "private note"
    assert bob_workspace == {"done": {}, "notes": {}}


def test_note_length_is_bounded(client):
    headers = {"Authorization": f"Bearer {make_token('alice')}"}
    response = client.put("/api/v1/notes/l1", json={"content": "x" * 20001}, headers=headers)
    assert response.status_code == 422
