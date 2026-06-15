from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/dashboard", tags=["Dashboards"])


@router.get("/super-admin")
async def super_admin_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = DashboardService(db)
    return await service.get_super_admin()


@router.get("/operations")
async def operations_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = DashboardService(db)
    return await service.get_operations()


@router.get("/warehouse")
async def warehouse_dashboard(
    warehouse_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    wh_id = warehouse_id or current_user.warehouse_id
    service = DashboardService(db)
    return await service.get_warehouse(wh_id)


@router.get("/customer")
async def customer_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    customer_id = current_user.customer_id
    if not customer_id:
        # For staff viewing a specific customer
        return {"error": "No customer linked to this user"}
    service = DashboardService(db)
    return await service.get_customer(customer_id)


@router.get("/regional")
async def regional_dashboard(
    region_id: Optional[int] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rid = region_id or current_user.region_id
    if not rid:
        return {"error": "No region specified"}
    service = DashboardService(db)
    return await service.get_regional(rid)
