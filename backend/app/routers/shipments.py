from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.dependencies import get_current_user, RequireAdmin, RequireStaff
from app.models.user import User
from app.models.shipment import Shipment, ShipmentEvent, Goods, Container, LogisticException as ShipmentException
from app.schemas.shipment import (
    ShipmentCreate, ShipmentUpdate, ShipmentResponse, ShipmentDetailResponse,
    ShipmentEventResponse, StageAdvanceRequest,
    GoodsCreate, GoodsUpdate, GoodsResponse,
    ContainerCreate, ContainerUpdate, ContainerResponse,
    DocumentCreate, DocumentResponse,
    InvoiceCreate, InvoiceResponse,
    ExceptionCreate, ExceptionUpdate, ExceptionResponse,
)
from app.services.shipment_service import ShipmentService, generate_goods_number, generate_exception_number

router = APIRouter(prefix="/shipments", tags=["Shipments"])


@router.get("", response_model=dict)
async def list_shipments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    stage: Optional[str] = None,
    customer_id: Optional[int] = None,
    region_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = ShipmentService(db)
    skip = (page - 1) * page_size
    shipments, total = await service.get_all(
        user=current_user,
        skip=skip,
        limit=page_size,
        status=status,
        stage=stage,
        customer_id=customer_id,
        region_id=region_id,
    )
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": (total + page_size - 1) // page_size,
        "items": [ShipmentResponse.model_validate(s) for s in shipments],
    }


@router.post("", response_model=ShipmentResponse, status_code=201)
async def create_shipment(
    body: ShipmentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RequireStaff),
):
    service = ShipmentService(db)
    return await service.create(body, current_user)


@router.get("/{shipment_id}", response_model=ShipmentDetailResponse)
async def get_shipment(
    shipment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = ShipmentService(db)
    shipment = await service.get_by_id(shipment_id, current_user)
    events = await service.get_events(shipment_id, current_user)
    response = ShipmentDetailResponse.model_validate(shipment)
    response.events = [ShipmentEventResponse.model_validate(e) for e in events]
    return response


@router.patch("/{shipment_id}", response_model=ShipmentResponse)
async def update_shipment(
    shipment_id: int,
    body: ShipmentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RequireStaff),
):
    service = ShipmentService(db)
    return await service.update(shipment_id, body, current_user)


@router.post("/{shipment_id}/advance-stage", response_model=ShipmentResponse)
async def advance_stage(
    shipment_id: int,
    body: StageAdvanceRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RequireStaff),
):
    service = ShipmentService(db)
    return await service.advance_stage(shipment_id, body, current_user)


@router.get("/{shipment_id}/events", response_model=List[ShipmentEventResponse])
async def get_events(
    shipment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = ShipmentService(db)
    return await service.get_events(shipment_id, current_user)
