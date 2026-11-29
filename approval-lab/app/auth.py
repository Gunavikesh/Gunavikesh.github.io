import os
from datetime import datetime, timedelta, timezone
from secrets import compare_digest

import jwt
from fastapi import HTTPException
from pydantic import BaseModel, Field

from app.common import SECRET, service

api = service("Identity")
ACCOUNTS = {name: os.environ[f"{name.upper()}_PASSWORD"].encode() for name in ("employee", "admin")}


class Credentials(BaseModel):
    username: str
    password: str = Field(max_length=256)


@api.post("/login")
def login(form: Credentials):
    if not compare_digest(ACCOUNTS.get(form.username, b""), form.password.encode()) or form.username not in ACCOUNTS:
        raise HTTPException(401, "Invalid credentials")
    now = datetime.now(timezone.utc)
    token = jwt.encode({"sub": form.username, "role": form.username, "aud": "approval-lab",
                        "iat": now, "exp": now + timedelta(minutes=30)}, SECRET, algorithm="HS256")
    return {"token": token, "role": form.username}
