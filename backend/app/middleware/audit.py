"""
Audit logging middleware.
Intercepts mutating requests and records actor, action, entity info to audit_logs table.
"""
import json
import time
from typing import Callable
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.core.security import decode_token
from app.models.audit import AuditLog
from datetime import datetime, timezone


AUDIT_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

# Map URL path prefixes to entity types
ENTITY_MAP = {
    "/shipments": "shipment",
    "/goods": "goods",
    "/containers": "container",
    "/exceptions": "exception",
    "/documents": "document",
    "/invoices": "invoice",
    "/customers": "customer",
    "/employees": "employee",
    "/warehouses": "warehouse",
    "/vessels": "vessel",
    "/vehicles": "vehicle",
    "/users": "user",
}


def _resolve_entity_type(path: str) -> str:
    for prefix, entity in ENTITY_MAP.items():
        if prefix in path:
            return entity
    return "unknown"


def _resolve_action_type(method: str) -> str:
    return {
        "POST": "CREATE",
        "PUT": "UPDATE",
        "PATCH": "UPDATE",
        "DELETE": "DELETE",
    }.get(method, "UNKNOWN")


class AuditMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        if request.method not in AUDIT_METHODS:
            return await call_next(request)

        # Extract user info from token (best effort, don't block request)
        actor_user_id = None
        actor_email = None
        role = None

        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
            payload = decode_token(token)
            if payload:
                actor_user_id = int(payload.get("sub", 0)) or None
                actor_email = payload.get("email")
                role = payload.get("role")

        # Skip audit for auth endpoints
        if "/auth/" in request.url.path:
            return await call_next(request)

        response = await call_next(request)

        # Log audit entry async (fire and forget)
        try:
            async with AsyncSessionLocal() as db:
                log = AuditLog(
                    actor_user_id=actor_user_id,
                    actor_email=actor_email,
                    role=role,
                    action_type=_resolve_action_type(request.method),
                    entity_type=_resolve_entity_type(request.url.path),
                    entity_id=None,
                    ip_address=request.client.host if request.client else None,
                    user_agent=request.headers.get("User-Agent"),
                    description=f"{request.method} {request.url.path}",
                    timestamp=datetime.now(timezone.utc),
                )
                db.add(log)
                await db.commit()
        except Exception:
            pass  # Audit failure must never break the main request

        return response
