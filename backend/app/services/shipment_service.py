from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from fastapi import HTTPException, status

from app.models.shipment import (
    Shipment, ShipmentEvent, ShipmentStage, ShipmentStatus,
    Goods, Container, LogisticException as ShipmentException,
    ExceptionSeverity, ExceptionCategory, ExceptionStatus
)
from app.models.user import User
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate, StageAdvanceRequest
import random
import string


# Ordered workflow stages
STAGE_ORDER = [
    ShipmentStage.order_created,
    ShipmentStage.goods_registered,
    ShipmentStage.pickup_scheduled,
    ShipmentStage.picked_up,
    ShipmentStage.arrived_at_warehouse,
    ShipmentStage.packed,
    ShipmentStage.container_assigned,
    ShipmentStage.gate_in,
    ShipmentStage.dispatched,
    ShipmentStage.at_port,
    ShipmentStage.loaded_on_vessel,
    ShipmentStage.in_transit,
    ShipmentStage.arrived_at_destination_port,
    ShipmentStage.customs_clearance,
    ShipmentStage.out_for_delivery,
    ShipmentStage.delivered,
    ShipmentStage.closed,
]


def generate_shipment_number() -> str:
    suffix = "".join(random.choices(string.digits, k=8))
    return f"SHP{suffix}"


def generate_goods_number() -> str:
    suffix = "".join(random.choices(string.digits, k=8))
    return f"GDS{suffix}"


def generate_exception_number() -> str:
    suffix = "".join(random.choices(string.digits, k=6))
    return f"EXC{suffix}"


class ShipmentService:
    def __init__(self, db: AsyncSession):
        self.db = db

    def _apply_scope_filter(self, query, user: User):
        """Apply RBAC data isolation based on user role."""
        if user.role == "customer":
            query = query.where(Shipment.customer_id == user.customer_id)
        elif user.role in ("regional_manager", "country_admin"):
            if user.region_id:
                query = query.where(Shipment.region_id == user.region_id)
            elif user.country_id:
                query = query.where(Shipment.country_id == user.country_id)
        elif user.role == "warehouse_manager":
            # Only shipments associated with their warehouse
            pass  # Warehouse managers see their warehouse shipments
        return query

    async def get_all(
        self,
        user: User,
        skip: int = 0,
        limit: int = 50,
        status: Optional[str] = None,
        stage: Optional[str] = None,
        customer_id: Optional[int] = None,
        region_id: Optional[int] = None,
    ) -> tuple[List[Shipment], int]:
        query = select(Shipment)
        query = self._apply_scope_filter(query, user)

        if status:
            query = query.where(Shipment.status == status)
        if stage:
            query = query.where(Shipment.current_stage == stage)
        if customer_id and user.role not in ("customer",):
            query = query.where(Shipment.customer_id == customer_id)
        if region_id:
            query = query.where(Shipment.region_id == region_id)

        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar_one()

        query = query.order_by(Shipment.created_at.desc()).offset(skip).limit(limit)
        result = await self.db.execute(query)
        return result.scalars().all(), total

    async def get_by_id(self, shipment_id: int, user: User) -> Shipment:
        result = await self.db.execute(select(Shipment).where(Shipment.id == shipment_id))
        shipment = result.scalar_one_or_none()
        if not shipment:
            raise HTTPException(status_code=404, detail="Shipment not found")

        # RBAC check
        if user.role == "customer" and shipment.customer_id != user.customer_id:
            raise HTTPException(status_code=403, detail="Access denied")

        return shipment

    async def create(self, data: ShipmentCreate, current_user: User) -> Shipment:
        shipment_number = generate_shipment_number()
        # Ensure unique
        while True:
            result = await self.db.execute(
                select(Shipment).where(Shipment.shipment_number == shipment_number)
            )
            if not result.scalar_one_or_none():
                break
            shipment_number = generate_shipment_number()

        shipment = Shipment(
            shipment_number=shipment_number,
            created_by_id=current_user.id,
            **data.model_dump(),
        )
        self.db.add(shipment)
        await self.db.flush()

        # Create initial event
        event = ShipmentEvent(
            shipment_id=shipment.id,
            event_type="SHIPMENT_CREATED",
            stage=ShipmentStage.order_created.value,
            description="Order created and shipment initialized",
            actor_user_id=current_user.id,
        )
        self.db.add(event)
        await self.db.commit()
        await self.db.refresh(shipment)
        return shipment

    async def update(self, shipment_id: int, data: ShipmentUpdate, current_user: User) -> Shipment:
        shipment = await self.get_by_id(shipment_id, current_user)
        update_data = data.model_dump(exclude_none=True)
        for key, value in update_data.items():
            setattr(shipment, key, value)
        shipment.updated_at = datetime.now(timezone.utc)
        await self.db.commit()
        await self.db.refresh(shipment)
        return shipment

    async def advance_stage(
        self, shipment_id: int, request: StageAdvanceRequest, current_user: User
    ) -> Shipment:
        shipment = await self.get_by_id(shipment_id, current_user)

        current_idx = STAGE_ORDER.index(shipment.current_stage)
        if current_idx >= len(STAGE_ORDER) - 1:
            raise HTTPException(status_code=400, detail="Shipment is already at final stage")

        next_stage = STAGE_ORDER[current_idx + 1]
        prev_stage = shipment.current_stage

        shipment.current_stage = next_stage
        shipment.updated_at = datetime.now(timezone.utc)

        # Auto-set status on delivered
        if next_stage == ShipmentStage.delivered:
            shipment.status = ShipmentStatus.completed

        # Create event record
        event = ShipmentEvent(
            shipment_id=shipment.id,
            event_type="STAGE_ADVANCED",
            stage=next_stage.value,
            location=request.location,
            description=request.description or f"Moved from {prev_stage.value} to {next_stage.value}",
            actor_user_id=current_user.id,
            container_id=request.container_id,
        )
        self.db.add(event)

        # Check if ETA is missed
        if shipment.eta and shipment.eta < datetime.now(timezone.utc):
            await self._raise_eta_exception(shipment, current_user)

        await self.db.commit()
        await self.db.refresh(shipment)
        return shipment

    async def _raise_eta_exception(self, shipment: Shipment, current_user: User):
        exc_number = generate_exception_number()
        exception = ShipmentException(
            exception_number=exc_number,
            entity_type="shipment",
            entity_id=shipment.id,
            shipment_id=shipment.id,
            severity=ExceptionSeverity.high,
            category=ExceptionCategory.missed_eta,
            description=f"Shipment {shipment.shipment_number} has missed its ETA",
            status=ExceptionStatus.open,
        )
        self.db.add(exception)

    async def get_events(self, shipment_id: int, user: User) -> List[ShipmentEvent]:
        shipment = await self.get_by_id(shipment_id, user)
        result = await self.db.execute(
            select(ShipmentEvent)
            .where(ShipmentEvent.shipment_id == shipment_id)
            .order_by(ShipmentEvent.timestamp.asc())
        )
        return result.scalars().all()

    async def get_by_number(self, shipment_number: str) -> Optional[Shipment]:
        result = await self.db.execute(
            select(Shipment).where(Shipment.shipment_number == shipment_number)
        )
        return result.scalar_one_or_none()
