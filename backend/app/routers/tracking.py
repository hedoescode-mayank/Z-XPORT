from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.models.shipment import Shipment, ShipmentEvent, ShipmentStage
from app.schemas.shipment import ShipmentEventResponse
from typing import List, Optional

router = APIRouter(prefix="/track", tags=["Public Tracking"])


@router.get("/{shipment_number}")
async def track_shipment(
    shipment_number: str,
    db: AsyncSession = Depends(get_db),
):
    """Public shipment tracking endpoint — no authentication required."""
    result = await db.execute(
        select(Shipment).where(Shipment.shipment_number == shipment_number.upper())
    )
    shipment = result.scalar_one_or_none()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    events_result = await db.execute(
        select(ShipmentEvent)
        .where(ShipmentEvent.shipment_id == shipment.id)
        .order_by(ShipmentEvent.timestamp.asc())
    )
    events = events_result.scalars().all()

    # Build timeline
    all_stages = [s.value for s in ShipmentStage]
    current_idx = all_stages.index(shipment.current_stage.value)

    timeline = []
    for i, stage in enumerate(all_stages):
        matching_event = next((e for e in events if e.stage == stage), None)
        timeline.append({
            "stage": stage,
            "status": "completed" if i < current_idx else ("active" if i == current_idx else "pending"),
            "timestamp": matching_event.timestamp.isoformat() if matching_event else None,
            "location": matching_event.location if matching_event else None,
            "description": matching_event.description if matching_event else None,
        })

    return {
        "shipment_number": shipment.shipment_number,
        "current_stage": shipment.current_stage.value,
        "status": shipment.status.value,
        "mode_of_transport": shipment.mode_of_transport.value,
        "priority": shipment.priority.value,
        "origin": shipment.origin_location,
        "destination": shipment.destination_location,
        "eta": shipment.eta.isoformat() if shipment.eta else None,
        "delay_reason": shipment.delay_reason,
        "created_at": shipment.created_at.isoformat(),
        "updated_at": shipment.updated_at.isoformat(),
        "timeline": timeline,
        "events": [
            {
                "event_type": e.event_type,
                "stage": e.stage,
                "location": e.location,
                "description": e.description,
                "timestamp": e.timestamp.isoformat(),
            }
            for e in events
        ],
    }
