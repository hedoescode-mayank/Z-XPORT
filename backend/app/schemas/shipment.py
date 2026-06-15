from pydantic import BaseModel
from typing import Optional, List, Any, Dict
from datetime import datetime
from app.models.shipment import (
    ShipmentStage, ShipmentStatus, ShipmentPriority, TransportMode,
    GoodsStatus, ContainerStatus, ContainerType, DocumentType,
    ApprovalStatus, InvoiceStatus, ExceptionSeverity, ExceptionStatus, ExceptionCategory
)


# ---- Shipment ----
class ShipmentCreate(BaseModel):
    customer_id: int
    origin_country_id: int
    destination_country_id: int
    origin_location: str
    destination_location: str
    mode_of_transport: TransportMode = TransportMode.sea
    priority: ShipmentPriority = ShipmentPriority.normal
    eta: Optional[datetime] = None
    region_id: Optional[int] = None
    country_id: Optional[int] = None
    assigned_manager_id: Optional[int] = None
    notes: Optional[str] = None


class ShipmentUpdate(BaseModel):
    priority: Optional[ShipmentPriority] = None
    status: Optional[ShipmentStatus] = None
    eta: Optional[datetime] = None
    delay_reason: Optional[str] = None
    assigned_manager_id: Optional[int] = None
    notes: Optional[str] = None


class StageAdvanceRequest(BaseModel):
    location: Optional[str] = None
    description: Optional[str] = None
    container_id: Optional[int] = None


class ShipmentEventResponse(BaseModel):
    id: int
    shipment_id: int
    event_type: str
    stage: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    actor_user_id: Optional[int] = None
    timestamp: datetime

    class Config:
        from_attributes = True


class ShipmentResponse(BaseModel):
    id: int
    shipment_number: str
    customer_id: int
    origin_country_id: int
    destination_country_id: int
    origin_location: str
    destination_location: str
    mode_of_transport: TransportMode
    priority: ShipmentPriority
    current_stage: ShipmentStage
    status: ShipmentStatus
    eta: Optional[datetime] = None
    delay_reason: Optional[str] = None
    assigned_manager_id: Optional[int] = None
    region_id: Optional[int] = None
    country_id: Optional[int] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ShipmentDetailResponse(ShipmentResponse):
    events: List[ShipmentEventResponse] = []


# ---- Goods ----
class GoodsCreate(BaseModel):
    customer_id: int
    shipment_id: Optional[int] = None
    origin_country_id: int
    destination_country_id: int
    category: str
    description: Optional[str] = None
    weight_kg: float = 0
    volume_cbm: float = 0
    declared_value: float = 0
    currency: str = "USD"
    is_hazardous: bool = False
    is_fragile: bool = False


class GoodsUpdate(BaseModel):
    shipment_id: Optional[int] = None
    container_id: Optional[int] = None
    current_status: Optional[GoodsStatus] = None
    current_location: Optional[str] = None


class GoodsResponse(BaseModel):
    id: int
    goods_number: str
    customer_id: int
    shipment_id: Optional[int] = None
    container_id: Optional[int] = None
    origin_country_id: int
    destination_country_id: int
    category: str
    description: Optional[str] = None
    weight_kg: float
    volume_cbm: float
    declared_value: float
    currency: str
    current_status: GoodsStatus
    current_location: Optional[str] = None
    is_hazardous: bool
    is_fragile: bool
    last_updated_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Container ----
class ContainerCreate(BaseModel):
    container_number: str
    seal_number: Optional[str] = None
    type: ContainerType = ContainerType.gp_20
    max_weight_kg: float = 0
    max_volume_cbm: float = 0
    shipment_id: Optional[int] = None
    vessel_id: Optional[int] = None
    vehicle_id: Optional[int] = None


class ContainerUpdate(BaseModel):
    seal_number: Optional[str] = None
    shipment_id: Optional[int] = None
    vessel_id: Optional[int] = None
    vehicle_id: Optional[int] = None
    current_status: Optional[ContainerStatus] = None
    current_location: Optional[str] = None
    eta: Optional[datetime] = None


class ContainerResponse(BaseModel):
    id: int
    container_number: str
    seal_number: Optional[str] = None
    type: ContainerType
    max_weight_kg: float
    max_volume_cbm: float
    current_weight_kg: float
    current_volume_cbm: float
    shipment_id: Optional[int] = None
    vessel_id: Optional[int] = None
    vehicle_id: Optional[int] = None
    current_status: ContainerStatus
    current_location: Optional[str] = None
    eta: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Document ----
class DocumentCreate(BaseModel):
    shipment_id: Optional[int] = None
    goods_id: Optional[int] = None
    container_id: Optional[int] = None
    document_type: DocumentType
    file_name: str
    file_url: Optional[str] = None
    notes: Optional[str] = None


class DocumentUpdate(BaseModel):
    approval_status: Optional[ApprovalStatus] = None
    notes: Optional[str] = None


class DocumentResponse(BaseModel):
    id: int
    shipment_id: Optional[int] = None
    goods_id: Optional[int] = None
    container_id: Optional[int] = None
    document_type: DocumentType
    file_name: str
    file_url: Optional[str] = None
    file_size_bytes: Optional[int] = None
    uploaded_by: Optional[int] = None
    approval_status: ApprovalStatus
    version: int
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Invoice ----
class InvoiceCreate(BaseModel):
    shipment_id: int
    customer_id: int
    amount: float
    currency: str = "USD"
    due_date: Optional[datetime] = None
    line_items: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None


class InvoiceUpdate(BaseModel):
    status: Optional[InvoiceStatus] = None
    paid_at: Optional[datetime] = None
    notes: Optional[str] = None


class InvoiceResponse(BaseModel):
    id: int
    invoice_number: str
    shipment_id: int
    customer_id: int
    amount: float
    currency: str
    status: InvoiceStatus
    due_date: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    line_items: Optional[Dict[str, Any]] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Exception ----
class ExceptionCreate(BaseModel):
    entity_type: str
    entity_id: int
    shipment_id: Optional[int] = None
    severity: ExceptionSeverity = ExceptionSeverity.medium
    category: ExceptionCategory = ExceptionCategory.other
    description: str
    assigned_to_user_id: Optional[int] = None
    remarks: Optional[str] = None


class ExceptionUpdate(BaseModel):
    status: Optional[ExceptionStatus] = None
    assigned_to_user_id: Optional[int] = None
    remarks: Optional[str] = None
    resolution_notes: Optional[str] = None
    resolved_at: Optional[datetime] = None


class ExceptionResponse(BaseModel):
    id: int
    exception_number: str
    entity_type: str
    entity_id: int
    shipment_id: Optional[int] = None
    severity: ExceptionSeverity
    category: ExceptionCategory
    description: str
    assigned_to_user_id: Optional[int] = None
    status: ExceptionStatus
    remarks: Optional[str] = None
    resolution_notes: Optional[str] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True
