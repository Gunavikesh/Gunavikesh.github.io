from typing import Literal
from uuid import UUID, uuid4

from fastapi import Depends, Header, HTTPException, Query
from psycopg.types.json import Jsonb
from pydantic import BaseModel, Field, StringConstraints
from typing_extensions import Annotated

from app.common import database, identity, service

api = service("Bill requests", """
CREATE TABLE IF NOT EXISTS bills (
    id uuid PRIMARY KEY, owner text NOT NULL, title text NOT NULL,
    amount_paise bigint NOT NULL CHECK (amount_paise > 0),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    decided_by text, created_at timestamptz NOT NULL DEFAULT now(),
    request_key uuid NOT NULL, UNIQUE (owner, request_key)
);
CREATE INDEX IF NOT EXISTS bills_owner_date ON bills(owner, created_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS outbox (
    id uuid PRIMARY KEY, payload jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz
);
CREATE INDEX IF NOT EXISTS outbox_pending ON outbox(created_at) WHERE sent_at IS NULL;
""")
PUBLIC = "id, owner, title, amount_paise, status, decided_by, created_at"


class Bill(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    amount_paise: int = Field(gt=0, le=100_000_000_00, strict=True)


class Decision(BaseModel):
    status: Literal["approved", "rejected"]


def record_event(conn, bill, kind):
    event_id = uuid4()
    event = {"event_id": str(event_id), "bill_id": str(bill["id"]), "owner": bill["owner"],
             "status": bill["status"], "kind": kind}
    conn.execute("INSERT INTO outbox(id, payload) VALUES (%s, %s)", (event_id, Jsonb(event)))


@api.get("/bills")
def bills(user=Depends(identity), limit: int = Query(50, ge=1, le=100)):
    with database() as conn:
        return conn.execute(
            f"SELECT {PUBLIC} FROM bills WHERE (%s OR owner=%s) ORDER BY created_at DESC, id DESC LIMIT %s",
            (user["role"] == "admin", user["sub"], limit),
        ).fetchall()


@api.post("/bills", status_code=201)
def create(body: Bill, idempotency_key: UUID = Header(), user=Depends(identity)):
    if user["role"] != "employee":
        raise HTTPException(403, "Employee role required")
    with database() as conn:
        bill = conn.execute(
            f"""INSERT INTO bills(id, owner, title, amount_paise, request_key)
            VALUES (%s,%s,%s,%s,%s) ON CONFLICT (owner, request_key) DO NOTHING RETURNING {PUBLIC}""",
            (uuid4(), user["sub"], body.title, body.amount_paise, idempotency_key),
        ).fetchone()
        if bill:
            record_event(conn, bill, "bill.submitted")
            return bill
        bill = conn.execute(f"SELECT {PUBLIC} FROM bills WHERE owner=%s AND request_key=%s",
                            (user["sub"], idempotency_key)).fetchone()
        if (bill["title"], bill["amount_paise"]) != (body.title, body.amount_paise):
            raise HTTPException(409, "Idempotency key already used for different data")
        return bill


@api.patch("/bills/{bill_id}")
def decide(bill_id: UUID, body: Decision, user=Depends(identity)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admin role required")
    with database() as conn:
        bill = conn.execute(
            f"UPDATE bills SET status=%s, decided_by=%s WHERE id=%s AND status='pending' RETURNING {PUBLIC}",
            (body.status, user["sub"], bill_id),
        ).fetchone()
        if bill:
            record_event(conn, bill, "bill.decided")
            return bill
        bill = conn.execute(f"SELECT {PUBLIC} FROM bills WHERE id=%s", (bill_id,)).fetchone()
        if bill is None:
            raise HTTPException(404, "Bill not found")
        if bill["status"] != body.status:
            raise HTTPException(409, "The bill already has a different decision")
        return bill
