import logging
import os
from uuid import UUID, uuid4

import httpx
from fastapi import Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from redis.exceptions import RedisError

from app.common import service

api = service("Approval Lab gateway")
api.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("WEB_ORIGINS", "http://localhost:8080").split(","),
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
    expose_headers=["X-Request-ID", "Retry-After"],
)
redis = Redis.from_url(os.environ["REDIS_URL"], socket_timeout=1)
log = logging.getLogger("uvicorn.error")
routes = {
    ("POST", "login"): os.environ["AUTH_URL"],
    ("GET", "bills"): os.environ["BILLS_URL"],
    ("POST", "bills"): os.environ["BILLS_URL"],
    ("PATCH", "bills"): os.environ["BILLS_URL"],
    ("GET", "notifications"): os.environ["NOTIFY_URL"],
}
RATE_LIMIT = """
local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('EXPIRE', KEYS[1], 60) end
return n
"""


@api.api_route("/api/{path:path}", methods=["GET", "POST", "PATCH"], include_in_schema=False)
async def proxy(path: str, request: Request):
    root, _, identifier = path.partition("/")
    upstream = routes.get((request.method, root))
    if upstream is None or (request.method == "PATCH") != bool(identifier) or path.endswith("/"):
        return JSONResponse({"detail": "Route not found"}, 404)
    if identifier:
        try:
            path = f"bills/{UUID(identifier)}"
        except ValueError:
            return JSONResponse({"detail": "Invalid bill ID"}, 422)

    request_id = str(uuid4())
    headers = {"x-request-id": request_id}
    try:
        count = await redis.eval(RATE_LIMIT, 1, f"rate:{root}:{request.client.host}")
    except RedisError:
        return JSONResponse({"detail": "Rate limiter unavailable"}, 503, headers)
    if count > (12 if root == "login" else 120):
        return JSONResponse({"detail": "Rate limit exceeded"}, 429, {**headers, "Retry-After": "60"})

    payload = bytearray()
    async for chunk in request.stream():
        payload.extend(chunk)
        if len(payload) > 16_384:
            return JSONResponse({"detail": "Request too large"}, 413, headers)

    forwarded = {key: request.headers[key] for key in ("authorization", "idempotency-key", "content-type")
                 if key in request.headers}
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(5, connect=1)) as client:
            result = await client.request(request.method, f"{upstream}/{path}", params=request.query_params,
                                          headers={**forwarded, **headers}, content=bytes(payload))
    except httpx.TimeoutException:
        return JSONResponse({"detail": "Upstream timed out"}, 504, headers)
    except httpx.RequestError:
        return JSONResponse({"detail": "Upstream unavailable"}, 502, headers)
    log.info("request_id=%s method=%s route=%s status=%s", request_id, request.method, root, result.status_code)
    return Response(result.content, result.status_code, headers=headers,
                    media_type=result.headers.get("content-type"))
