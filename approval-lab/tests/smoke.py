"""Run against Compose. Exercises gateway, both roles, PostgreSQL and Redis Streams."""
import os
import time
from pathlib import Path
from uuid import uuid4

import httpx

config = dict(line.split("=", 1) for line in Path(".env").read_text().splitlines() if line and not line.startswith("#"))
base = os.getenv("APPROVAL_API", "http://localhost:8000") + "/api"
with httpx.Client(base_url=base, timeout=6) as client:
    def sign_in(name):
        response = client.post("/login", json={"username": name, "password": config[f"{name.upper()}_PASSWORD"]})
        return {"Authorization": "Bearer " + response.raise_for_status().json()["token"]}

    employee = sign_in("employee")
    admin = sign_in("admin")
    key = str(uuid4())
    headers = {**employee, "Idempotency-Key": key}
    payload = {"title": "Smoke test " + key, "amount_paise": 159900}
    assert client.get("/bills").status_code == 401
    bill = client.post("/bills", headers=headers, json=payload).raise_for_status().json()
    assert client.post("/bills", headers=headers, json=payload).raise_for_status().json()["id"] == bill["id"]
    assert client.post("/bills", headers=headers, json={**payload, "amount_paise": 1}).status_code == 409
    route = "/bills/" + bill["id"]
    assert client.patch(route, headers=employee, json={"status": "approved"}).status_code == 403
    assert client.patch(route, headers=admin, json={"status": "approved"}).raise_for_status().json()["status"] == "approved"
    assert client.patch(route, headers=admin, json={"status": "rejected"}).status_code == 409
    deadline = time.monotonic() + 20
    while time.monotonic() < deadline:
        inbox = client.get("/notifications", headers=employee).raise_for_status().json()
        events = [entry for entry in inbox if entry["bill_id"] == bill["id"]]
        if len(events) >= 2:
            assert sorted(event["kind"] for event in events) == ["bill.decided", "bill.submitted"]
            print("Smoke test passed")
            break
        time.sleep(0.5)
    else:
        raise AssertionError("Expected both notification events")
