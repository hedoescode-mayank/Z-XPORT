from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class PaginatedResponse(BaseModel):
    total: int
    page: int
    page_size: int
    pages: int
    items: List[Any]


class MessageResponse(BaseModel):
    message: str


class StatsCard(BaseModel):
    label: str
    value: Any
    change: Optional[float] = None
    change_type: Optional[str] = None  # "up" | "down" | "neutral"
    unit: Optional[str] = None


class SuperAdminDashboard(BaseModel):
    total_shipments: int
    active_shipments: int
    delayed_shipments: int
    completed_shipments: int
    active_containers: int
    total_warehouses: int
    total_customers: int
    total_employees: int
    open_exceptions: int
    critical_exceptions: int
    shipments_by_stage: List[dict]
    shipments_by_mode: List[dict]
    shipments_by_region: List[dict]
    monthly_shipment_trend: List[dict]
    exception_trend: List[dict]
    warehouse_utilization: List[dict]


class OperationsDashboard(BaseModel):
    live_shipment_count: int
    pending_pickups: int
    in_transit_containers: int
    delayed_shipments: int
    customs_pending: int
    open_exceptions: int
    critical_exceptions: int
    recent_events: List[dict]
    shipments_by_stage: List[dict]
    daily_movement: List[dict]


class WarehouseDashboard(BaseModel):
    total_inbound_today: int
    total_outbound_today: int
    current_stock_count: int
    total_capacity_cbm: float
    used_capacity_cbm: float
    utilization_percent: float
    damaged_goods_count: int
    pending_scans: int
    warehouses: List[dict]


class CustomerDashboard(BaseModel):
    total_shipments: int
    active_shipments: int
    delivered_shipments: int
    open_invoices: int
    overdue_invoices: int
    total_outstanding: float
    recent_shipments: List[dict]
    shipments_by_stage: List[dict]


class RegionalDashboard(BaseModel):
    region_name: str
    total_shipments: int
    active_shipments: int
    delayed_shipments: int
    warehouses: List[dict]
    vehicles_in_transit: int
    open_exceptions: int
    operational_efficiency: float
