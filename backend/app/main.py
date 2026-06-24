from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.core.config import settings
from app.core.database import create_tables
from app.core.security import decode_token
from app.middleware.audit import AuditMiddleware
from app.websocket.hub import manager
from app.routers import auth, shipments, master, dashboard, exceptions, tracking

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("zxport")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Z-XPORT starting up...")
    await create_tables()
    # Auto-seed in development
    if settings.ENVIRONMENT == "development":
        try:
            from app.core.database import AsyncSessionLocal
            from app.seed.seeder import seed
            async with AsyncSessionLocal() as db:
                await seed(db)
        except Exception as e:
            logger.warning(f"Seed skipped or partial: {e}")
    yield
    logger.info("👋 Z-XPORT shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Enterprise Logistics ERP & Supply Chain Visibility Platform",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Audit middleware
app.add_middleware(AuditMiddleware)

# Routers
API_PREFIX = "/api/v1"
app.include_router(auth.router, prefix=API_PREFIX)
app.include_router(shipments.router, prefix=API_PREFIX)
app.include_router(master.router, prefix=API_PREFIX)
app.include_router(dashboard.router, prefix=API_PREFIX)
app.include_router(exceptions.router, prefix=API_PREFIX)
app.include_router(tracking.router, prefix=API_PREFIX)


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


@app.websocket("/api/v1/ws/updates")
async def websocket_updates(websocket: WebSocket):
    """Real-time update stream. Send Authorization header token as first message."""
    # Accept connection first, then wait for auth token
    await websocket.accept()
    user_id = 0
    role = "unknown"
    try:
        auth_msg = await websocket.receive_text()
        payload = decode_token(auth_msg)
        if not payload:
            await websocket.send_text('{"error": "Unauthorized"}')
            await websocket.close()
            return

        user_id = int(payload.get("sub", 0))
        role = payload.get("role", "unknown")

        # Re-register via manager (already accepted, add to maps)
        if user_id not in manager.active_connections:
            manager.active_connections[user_id] = set()
        manager.active_connections[user_id].add(websocket)
        if role not in manager.role_map:
            manager.role_map[role] = set()
        manager.role_map[role].add(user_id)

        await websocket.send_text('{"status": "connected", "message": "Real-time updates active"}')

        while True:
            # Keep connection alive and handle pings
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text('{"type": "pong"}')

    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id, role)

# Backend improvement part 1
# Backend improvement part 2
# Backend improvement part 3
# Backend improvement part 4
# Backend improvement part 5
# Backend improvement part 6
# Backend improvement part 7
# Backend improvement part 8
