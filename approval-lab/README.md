# Approval Lab

An end-to-end bill-request system for a small team. An employee submits a bill, one admin approves or rejects it, and a background worker delivers submission and decision events to an in-app inbox. Amounts are stored as integer paise.

## Run the live stack

Requires Python 3.10+ and Docker with the Compose plugin.

```sh
python setup_env.py
docker compose up --build -d
```

Open [the dashboard](http://localhost:8080) and select **Live FastAPI**. Sign in as `employee` using `EMPLOYEE_PASSWORD` from your local `.env`, then submit a bill. Sign in as `admin` using `ADMIN_PASSWORD` and approve or reject it. Refresh the inbox after the worker processes the decision. View metrics at [Prometheus](http://localhost:9090) with `sum by (instance, status) (rate(api_responses_total[5m]))`.

```sh
python -m pip install httpx
python tests/smoke.py
docker compose down
```

The smoke test creates one synthetic request and leaves it in the local database. Compose persists both databases and the Redis stream across ordinary restarts.

## Architecture

```mermaid
flowchart TD
    UI["Dashboard"] --> GW["FastAPI gateway"]
    GW --> AUTH["Identity API"]
    GW --> BILLS["Bill API"]
    GW --> INBOX["Notification API"]
    BILLS --> BDB[("Bills PostgreSQL")]
    INBOX --> NDB[("Inbox PostgreSQL")]
    BDB --> RELAY["Outbox relay"]
    RELAY --> STREAM[("Redis Streams")]
    STREAM --> WORKER["Notification worker"]
    WORKER --> NDB
    GW --> STREAM
```

| System design concept | Implementation |
| --- | --- |
| API gateway | Explicit method/path allowlist, bounded body size, upstream timeouts, request IDs and structured access messages |
| Authentication and authorization | Two configured demonstration accounts, short-lived JWT and role checks in each business service |
| Persistence | Separate PostgreSQL instances for bill and inbox state, indexed access paths, bounded queries |
| Idempotency | Unique employee/request key with payload conflict checks. A repeated identical decision returns the existing result |
| Concurrent decisions | Conditional update permits exactly one transition from pending |
| Transactional outbox | Bill changes and events commit together. Relay locks batches with `SKIP LOCKED` |
| Message delivery | Redis Streams consumer group, reclaim after a worker stalls, durable AOF, and a dead-letter stream for malformed events |
| Duplicate delivery | Event ID is the inbox primary key. Workers acknowledge only after the inbox commit |
| Rate limiting | Atomic Redis fixed-window counter per client IP and route, with a tighter login limit |
| Observability | Health endpoints, Prometheus counters per service and gateway request IDs |
| Delivery | Compose for the live system, GitHub Actions for integration tests and GitHub Pages for the dashboard |

Delivery is at least once. A relay crash after publishing and before its database commit can repeat a message. The worker's unique event ID makes replay safe. The inbox is eventually consistent. During a Redis outage the gateway returns HTTP 503, and background processes retry. A single Redis instance and each single PostgreSQL instance are failure domains. Stream and outbox storage grow with traffic. Apply backups and retention before long-running use.

## Publish the dashboard on GitHub Pages

Push this directory to the `main` branch of a GitHub repository. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**, then run **Publish Approval Lab** from the Actions tab. All dashboard assets use relative links and work under a repository subpath.

The Pages dashboard opens in browser demo mode. Demo submissions, decisions and notifications stay in that browser's local storage. To enable the live option for remote users, run Compose on your own host, put an HTTPS reverse proxy in front of the gateway, and set `WEB_ORIGINS` to your Pages origin, for example `https://your-user.github.io`. Configure the proxy and gateway to preserve trusted client IPs before using IP rate limits behind that proxy. Use separate secrets and managed identity before enrolling real users.

## API through the gateway

| Method and path | Access |
| --- | --- |
| POST /api/login | Username and password |
| GET /api/bills | Employee sees own records. Admin sees all |
| POST /api/bills | Employee, with an `Idempotency-Key` UUID |
| PATCH /api/bills/{id} | Admin, with `{"status":"approved"}` or `{"status":"rejected"}` |
| GET /api/notifications | Employee sees own notifications. Admin sees all |

The bill and notification list endpoints return the most recent records. This learning project uses two demo accounts and startup DDL. It includes neither account enrollment nor database migration history. Kubernetes, sharding, distributed tracing and a dedicated cache are outside the current implementation.
