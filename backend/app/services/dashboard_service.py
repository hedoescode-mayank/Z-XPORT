from datetime import datetime, timezone, timedelta
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, case, extract

from app.models.shipment import (
    Shipment, ShipmentStage, ShipmentStatus, Container, ContainerStatus,
    LogisticException as ShipmentException, ExceptionStatus, ExceptionSeverity,
    Goods, Invoice, InvoiceStatus
)
from app.models.master import Warehouse, Customer, Employee, Vessel, Vehicle
from app.models.user import User
from app.schemas.dashboard import (
    SuperAdminDashboard, OperationsDashboard, WarehouseDashboard,
    CustomerDashboard, RegionalDashboard
)


class DashboardService:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_super_admin(self) -> SuperAdminDashboard:
        # Shipment counts
        total = (await self.db.execute(select(func.count(Shipment.id)))).scalar_one()
        active = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.status == ShipmentStatus.active)
        )).scalar_one()
        delayed = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.status == ShipmentStatus.delayed)
        )).scalar_one()
        completed = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.status == ShipmentStatus.completed)
        )).scalar_one()

        # Container counts
        active_containers = (await self.db.execute(
            select(func.count(Container.id)).where(
                Container.current_status == ContainerStatus.in_transit
            )
        )).scalar_one()

        # Master data counts
        total_warehouses = (await self.db.execute(select(func.count(Warehouse.id)))).scalar_one()
        total_customers = (await self.db.execute(select(func.count(Customer.id)))).scalar_one()
        total_employees = (await self.db.execute(select(func.count(Employee.id)))).scalar_one()

        # Exception counts
        open_exceptions = (await self.db.execute(
            select(func.count(ShipmentException.id)).where(
                ShipmentException.status.in_([ExceptionStatus.open, ExceptionStatus.in_progress])
            )
        )).scalar_one()
        critical_exceptions = (await self.db.execute(
            select(func.count(ShipmentException.id)).where(
                and_(
                    ShipmentException.severity == ExceptionSeverity.critical,
                    ShipmentException.status != ExceptionStatus.closed,
                )
            )
        )).scalar_one()

        # Shipments by stage
        stage_result = await self.db.execute(
            select(Shipment.current_stage, func.count(Shipment.id))
            .group_by(Shipment.current_stage)
        )
        shipments_by_stage = [
            {"stage": row[0].value, "count": row[1]} for row in stage_result
        ]

        # Shipments by mode
        mode_result = await self.db.execute(
            select(Shipment.mode_of_transport, func.count(Shipment.id))
            .group_by(Shipment.mode_of_transport)
        )
        shipments_by_mode = [
            {"mode": row[0].value, "count": row[1]} for row in mode_result
        ]

        # Monthly trend (last 6 months)
        monthly_trend = []
        for i in range(5, -1, -1):
            month_start = datetime.now(timezone.utc).replace(day=1) - timedelta(days=30 * i)
            month_end = (month_start.replace(day=28) + timedelta(days=4)).replace(day=1)
            count = (await self.db.execute(
                select(func.count(Shipment.id)).where(
                    and_(
                        Shipment.created_at >= month_start,
                        Shipment.created_at < month_end,
                    )
                )
            )).scalar_one()
            monthly_trend.append({
                "month": month_start.strftime("%b %Y"),
                "count": count,
            })

        # Warehouse utilization
        wh_result = await self.db.execute(
            select(Warehouse.name, Warehouse.capacity_cbm, Warehouse.current_utilization_cbm)
            .where(Warehouse.is_active == True)
        )
        warehouse_utilization = [
            {
                "name": row[0],
                "capacity": float(row[1]),
                "used": float(row[2]),
                "percent": round((float(row[2]) / float(row[1]) * 100), 1) if row[1] > 0 else 0,
            }
            for row in wh_result
        ]

        return SuperAdminDashboard(
            total_shipments=total,
            active_shipments=active,
            delayed_shipments=delayed,
            completed_shipments=completed,
            active_containers=active_containers,
            total_warehouses=total_warehouses,
            total_customers=total_customers,
            total_employees=total_employees,
            open_exceptions=open_exceptions,
            critical_exceptions=critical_exceptions,
            shipments_by_stage=shipments_by_stage,
            shipments_by_mode=shipments_by_mode,
            shipments_by_region=[],
            monthly_shipment_trend=monthly_trend,
            exception_trend=[],
            warehouse_utilization=warehouse_utilization,
        )

    async def get_operations(self) -> OperationsDashboard:
        live = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.status == ShipmentStatus.active)
        )).scalar_one()

        pending_pickups = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                Shipment.current_stage == ShipmentStage.pickup_scheduled
            )
        )).scalar_one()

        in_transit = (await self.db.execute(
            select(func.count(Container.id)).where(
                Container.current_status == ContainerStatus.in_transit
            )
        )).scalar_one()

        delayed = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.status == ShipmentStatus.delayed)
        )).scalar_one()

        customs_pending = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                Shipment.current_stage == ShipmentStage.customs_clearance
            )
        )).scalar_one()

        open_exc = (await self.db.execute(
            select(func.count(ShipmentException.id)).where(
                ShipmentException.status == ExceptionStatus.open
            )
        )).scalar_one()

        critical_exc = (await self.db.execute(
            select(func.count(ShipmentException.id)).where(
                and_(
                    ShipmentException.severity == ExceptionSeverity.critical,
                    ShipmentException.status != ExceptionStatus.closed,
                )
            )
        )).scalar_one()

        stage_result = await self.db.execute(
            select(Shipment.current_stage, func.count(Shipment.id))
            .group_by(Shipment.current_stage)
        )
        shipments_by_stage = [
            {"stage": row[0].value, "count": row[1]} for row in stage_result
        ]

        return OperationsDashboard(
            live_shipment_count=live,
            pending_pickups=pending_pickups,
            in_transit_containers=in_transit,
            delayed_shipments=delayed,
            customs_pending=customs_pending,
            open_exceptions=open_exc,
            critical_exceptions=critical_exc,
            recent_events=[],
            shipments_by_stage=shipments_by_stage,
            daily_movement=[],
        )

    async def get_warehouse(self, warehouse_id: Optional[int] = None) -> WarehouseDashboard:
        query = select(Warehouse)
        if warehouse_id:
            query = query.where(Warehouse.id == warehouse_id)
        wh_result = await self.db.execute(query)
        warehouses = wh_result.scalars().all()

        total_cap = sum(float(w.capacity_cbm) for w in warehouses)
        total_used = sum(float(w.current_utilization_cbm) for w in warehouses)

        wh_data = [
            {
                "id": w.id,
                "name": w.name,
                "capacity": float(w.capacity_cbm),
                "used": float(w.current_utilization_cbm),
                "percent": w.utilization_percent,
            }
            for w in warehouses
        ]

        return WarehouseDashboard(
            total_inbound_today=0,
            total_outbound_today=0,
            current_stock_count=0,
            total_capacity_cbm=total_cap,
            used_capacity_cbm=total_used,
            utilization_percent=round((total_used / total_cap * 100) if total_cap > 0 else 0, 1),
            damaged_goods_count=0,
            pending_scans=0,
            warehouses=wh_data,
        )

    async def get_customer(self, customer_id: int) -> CustomerDashboard:
        total = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.customer_id == customer_id)
        )).scalar_one()

        active = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                and_(Shipment.customer_id == customer_id, Shipment.status == ShipmentStatus.active)
            )
        )).scalar_one()

        delivered = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                and_(Shipment.customer_id == customer_id, Shipment.status == ShipmentStatus.completed)
            )
        )).scalar_one()

        open_inv = (await self.db.execute(
            select(func.count(Invoice.id)).where(
                and_(Invoice.customer_id == customer_id, Invoice.status == InvoiceStatus.sent)
            )
        )).scalar_one()

        overdue_inv = (await self.db.execute(
            select(func.count(Invoice.id)).where(
                and_(Invoice.customer_id == customer_id, Invoice.status == InvoiceStatus.overdue)
            )
        )).scalar_one()

        recent_result = await self.db.execute(
            select(Shipment)
            .where(Shipment.customer_id == customer_id)
            .order_by(Shipment.created_at.desc())
            .limit(5)
        )
        recent = [
            {
                "id": s.id,
                "shipment_number": s.shipment_number,
                "current_stage": s.current_stage.value,
                "status": s.status.value,
                "origin": s.origin_location,
                "destination": s.destination_location,
                "eta": s.eta.isoformat() if s.eta else None,
            }
            for s in recent_result.scalars().all()
        ]

        stage_result = await self.db.execute(
            select(Shipment.current_stage, func.count(Shipment.id))
            .where(Shipment.customer_id == customer_id)
            .group_by(Shipment.current_stage)
        )

        return CustomerDashboard(
            total_shipments=total,
            active_shipments=active,
            delivered_shipments=delivered,
            open_invoices=open_inv,
            overdue_invoices=overdue_inv,
            total_outstanding=0.0,
            recent_shipments=recent,
            shipments_by_stage=[{"stage": r[0].value, "count": r[1]} for r in stage_result],
        )

    async def get_regional(self, region_id: int) -> RegionalDashboard:
        from app.models.master import Region
        region_result = await self.db.execute(select(Region).where(Region.id == region_id))
        region = region_result.scalar_one_or_none()

        total = (await self.db.execute(
            select(func.count(Shipment.id)).where(Shipment.region_id == region_id)
        )).scalar_one()

        active = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                and_(Shipment.region_id == region_id, Shipment.status == ShipmentStatus.active)
            )
        )).scalar_one()

        delayed = (await self.db.execute(
            select(func.count(Shipment.id)).where(
                and_(Shipment.region_id == region_id, Shipment.status == ShipmentStatus.delayed)
            )
        )).scalar_one()

        wh_data = await self.get_warehouse()

        return RegionalDashboard(
            region_name=region.name if region else "Unknown",
            total_shipments=total,
            active_shipments=active,
            delayed_shipments=delayed,
            warehouses=wh_data.warehouses,
            vehicles_in_transit=0,
            open_exceptions=0,
            operational_efficiency=round((active / total * 100) if total > 0 else 0, 1),
        )

    # Import needed for type hint
    from typing import Optional
