import json
import logging
import os
import time
from uuid import UUID, uuid4

from redis import Redis
from redis.exceptions import ResponseError

from app.common import database

STREAM = "bill-events"
GROUP = "notification-workers"
redis = Redis.from_url(os.environ["REDIS_URL"], decode_responses=True, socket_timeout=5)
log = logging.getLogger(__name__)


def publish_batch():
    with database() as conn:
        rows = conn.execute(
            """SELECT id, payload FROM outbox WHERE sent_at IS NULL ORDER BY created_at
            LIMIT 25 FOR UPDATE SKIP LOCKED"""
        ).fetchall()
        for row in rows:
            redis.xadd(STREAM, {"payload": json.dumps(row["payload"])})
            conn.execute("UPDATE outbox SET sent_at=now() WHERE id=%s", (row["id"],))
    return len(rows)


def deliver(message_id, fields):
    try:
        payload = json.loads(fields["payload"])
        values = tuple(payload[key] for key in ("event_id", "bill_id", "owner", "status", "kind"))
        UUID(values[0])
        UUID(values[1])
        if not all(isinstance(value, str) for value in values[2:]):
            raise ValueError("Expected string event fields")
    except (ValueError, KeyError, TypeError, AttributeError):
        # Atomically preserve an invalid message and acknowledge the original.
        with redis.pipeline(transaction=True) as pipe:
            pipe.xadd("bill-events-dead-letter", {"message_id": message_id, **fields})
            pipe.xack(STREAM, GROUP, message_id)
            pipe.execute()
        log.warning("Invalid bill event %s moved to dead-letter stream", message_id)
        return
    with database() as conn:
        conn.execute(
            """INSERT INTO notification_inbox(event_id,bill_id,owner,status,kind)
            VALUES (%s,%s,%s,%s,%s) ON CONFLICT (event_id) DO NOTHING""", values
        )
    redis.xack(STREAM, GROUP, message_id)


def consume():
    try:
        redis.xgroup_create(STREAM, GROUP, mkstream=True)
    except ResponseError as error:
        if "BUSYGROUP" not in str(error):
            raise
    consumer = str(uuid4())
    cursor = "0-0"
    while True:
        cursor, pending, *_ = redis.xautoclaim(STREAM, GROUP, consumer, 30_000, cursor, count=25)
        for message_id, fields in pending:
            deliver(message_id, fields)
        for _, entries in redis.xreadgroup(GROUP, consumer, {STREAM: ">"}, count=25, block=1000):
            for message_id, fields in entries:
                deliver(message_id, fields)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    while True:
        try:
            if os.environ["EVENT_MODE"] == "relay":
                if not publish_batch():
                    time.sleep(0.5)
            else:
                consume()
        except Exception:
            log.exception("Event processing failed. Retrying in two seconds.")
            time.sleep(2)
