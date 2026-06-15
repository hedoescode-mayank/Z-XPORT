"""
WebSocket connection manager for real-time dashboard updates.
Each user subscribes to a personal channel and receives role-scoped events.
"""
from typing import Dict, Set
from fastapi import WebSocket
import json
import asyncio


class ConnectionManager:
    def __init__(self):
        # user_id -> set of websocket connections
        self.active_connections: Dict[int, Set[WebSocket]] = {}
        # role -> set of user_ids (for broadcast by role)
        self.role_map: Dict[str, Set[int]] = {}

    async def connect(self, websocket: WebSocket, user_id: int, role: str):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = set()
        self.active_connections[user_id].add(websocket)

        if role not in self.role_map:
            self.role_map[role] = set()
        self.role_map[role].add(user_id)

    def disconnect(self, websocket: WebSocket, user_id: int, role: str):
        if user_id in self.active_connections:
            self.active_connections[user_id].discard(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
                if role in self.role_map:
                    self.role_map[role].discard(user_id)

    async def send_to_user(self, user_id: int, message: dict):
        """Send a message to all connections of a specific user."""
        if user_id in self.active_connections:
            dead = set()
            for ws in self.active_connections[user_id]:
                try:
                    await ws.send_text(json.dumps(message))
                except Exception:
                    dead.add(ws)
            for ws in dead:
                self.active_connections[user_id].discard(ws)

    async def broadcast_to_role(self, role: str, message: dict):
        """Broadcast to all users with a specific role."""
        if role in self.role_map:
            tasks = [
                self.send_to_user(uid, message)
                for uid in self.role_map[role]
            ]
            await asyncio.gather(*tasks, return_exceptions=True)

    async def broadcast_all(self, message: dict):
        """Broadcast to all connected users."""
        tasks = [
            self.send_to_user(uid, message)
            for uid in list(self.active_connections.keys())
        ]
        await asyncio.gather(*tasks, return_exceptions=True)

    async def notify_shipment_update(self, shipment_id: int, event_type: str, data: dict):
        """Notify relevant roles of a shipment update."""
        message = {
            "type": "SHIPMENT_UPDATE",
            "event": event_type,
            "shipment_id": shipment_id,
            "data": data,
        }
        # Notify all operations/admin roles
        for role in ("super_admin", "admin", "operations_manager", "transport_manager"):
            await self.broadcast_to_role(role, message)

    async def notify_exception(self, exception_id: int, severity: str, data: dict):
        """Push critical exception alerts."""
        message = {
            "type": "EXCEPTION_ALERT",
            "severity": severity,
            "exception_id": exception_id,
            "data": data,
        }
        for role in ("super_admin", "admin", "operations_manager", "support_agent"):
            await self.broadcast_to_role(role, message)


# Singleton manager instance
manager = ConnectionManager()
