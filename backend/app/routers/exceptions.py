from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.dependencies import get_current_user, RequireStaff
from app.models.user import User
from app.models.shipment import LogisticException as ShipmentException, ExceptionStatus
from app.schemas.shipment import ExceptionCreate, ExceptionUpdate, ExceptionResponse
from app.services.shipment_service import generate_exception_number
from datetime import datetime, timezone

router = APIRouter(prefix="/exceptions", tags=["Exceptions"])


@router.get("", response_model=dict)
async def list_exceptions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    severity: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(ShipmentException)
    if status:
        query = query.where(ShipmentException.status == status)
    if severity:
        query = query.where(ShipmentException.severity == severity)
    if category:
        query = query.where(ShipmentException.category == category)

    total = (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
    skip = (page - 1) * page_size
    result = await db.execute(query.order_by(ShipmentException.created_at.desc()).offset(skip).limit(page_size))
    items = [ExceptionResponse.model_validate(e) for e in result.scalars().all()]

    return {"total": total, "page": page, "page_size": page_size, "pages": (total + page_size - 1) // page_size, "items": items}


@router.post("", response_model=ExceptionResponse, status_code=201)
async def create_exception(
    body: ExceptionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RequireStaff),
):
    exc_number = generate_exception_number()
    exception = ShipmentException(exception_number=exc_number, **body.model_dump())
    db.add(exception)
    await db.commit()
    await db.refresh(exception)
    return exception


@router.get("/{exception_id}", response_model=ExceptionResponse)
async def get_exception(
    exception_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(ShipmentException).where(ShipmentException.id == exception_id))
    exc = result.scalar_one_or_none()
    if not exc:
        raise HTTPException(status_code=404, detail="Exception not found")
    return exc


@router.patch("/{exception_id}", response_model=ExceptionResponse)
async def update_exception(
    exception_id: int,
    body: ExceptionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RequireStaff),
):
    result = await db.execute(select(ShipmentException).where(ShipmentException.id == exception_id))
    exc = result.scalar_one_or_none()
    if not exc:
        raise HTTPException(status_code=404, detail="Exception not found")

    update_data = body.model_dump(exclude_none=True)
    for key, value in update_data.items():
        setattr(exc, key, value)

    if body.status == ExceptionStatus.resolved and not exc.resolved_at:
        exc.resolved_at = datetime.now(timezone.utc)

    exc.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(exc)
    return exc
