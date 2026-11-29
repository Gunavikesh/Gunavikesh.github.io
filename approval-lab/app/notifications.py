from fastapi import Depends

from app.common import database, identity, service

SCHEMA = """
CREATE TABLE IF NOT EXISTS notification_inbox (
    event_id uuid PRIMARY KEY, bill_id uuid NOT NULL, owner text NOT NULL,
    status text NOT NULL, kind text NOT NULL, received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notification_owner_date ON notification_inbox(owner, received_at DESC);
"""
api = service("Notification inbox", SCHEMA)


@api.get("/notifications")
def inbox(user=Depends(identity)):
    with database() as conn:
        return conn.execute(
            """SELECT event_id, bill_id, status, kind, received_at FROM notification_inbox
            WHERE (%s OR owner=%s) ORDER BY received_at DESC, event_id DESC LIMIT 50""",
            (user["role"] == "admin", user["sub"]),
        ).fetchall()
