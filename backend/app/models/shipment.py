from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import (
    String, Integer, DateTime, ForeignKey, Text, Numeric,
    Enum as SAEnum, JSON, Boolean
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
import enum


class ShipmentStage(str, enum.Enum):
    order_created = "ORDER_CREATED"
    goods_registered = "GOODS_REGISTERED"
    pickup_scheduled = "PICKUP_SCHEDULED"
    picked_up = "PICKED_UP"
    arrived_at_warehouse = "ARRIVED_AT_WAREHOUSE"
    packed = "PACKED"
    container_assigned = "CONTAINER_ASSIGNED"
    gate_in = "GATE_IN"
    dispatched = "DISPATCHED"
    at_port = "AT_PORT"
    loaded_on_vessel = "LOADED_ON_VESSEL"
    in_transit = "IN_TRANSIT"
    arrived_at_destination_port = "ARRIVED_AT_DESTINATION_PORT"
    customs_clearance = "CUSTOMS_CLEARANCE"
    out_for_delivery = "OUT_FOR_DELIVERY"
    delivered = "DELIVERED"
    closed = "CLOSED"


class ShipmentStatus(str, enum.Enum):
    active = "active"
    on_hold = "on_hold"
    delayed = "delayed"
    cancelled = "cancelled"
    completed = "completed"


class ShipmentPriority(str, enum.Enum):
    low = "low"
    normal = "normal"
    high = "high"
    critical = "critical"


class TransportMode(str, enum.Enum):
    sea = "sea"
    air = "air"
    road = "road"
    rail = "rail"
    multimodal = "multimodal"


class GoodsStatus(str, enum.Enum):
    registered = "registered"
    picked_up = "picked_up"
    in_warehouse = "in_warehouse"
    packed = "packed"
    in_container = "in_container"
    in_transit = "in_transit"
    delivered = "delivered"
    damaged = "damaged"
    lost = "lost"


class ContainerStatus(str, enum.Enum):
    empty = "empty"
    loading = "loading"
    loaded = "loaded"
    sealed = "sealed"
    in_transit = "in_transit"
    at_port = "at_port"
    customs = "customs"
    delivered = "delivered"
    damaged = "damaged"


class ContainerType(str, enum.Enum):
    gp_20 = "20GP"
    gp_40 = "40GP"
    hc_40 = "40HC"
    reefer_20 = "20RF"
    reefer_40 = "40RF"
    open_top = "OT"
    flat_rack = "FR"


class DocumentType(str, enum.Enum):
    invoice = "invoice"
    bill_of_lading = "bill_of_lading"
    packing_list = "packing_list"
    customs_declaration = "customs_declaration"
    certificate_of_origin = "certificate_of_origin"
    proof_of_delivery = "proof_of_delivery"
    transport_document = "transport_document"
    warehouse_receipt = "warehouse_receipt"
    insurance_certificate = "insurance_certificate"
    other = "other"


class ApprovalStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class InvoiceStatus(str, enum.Enum):
    draft = "draft"
    sent = "sent"
    paid = "paid"
    overdue = "overdue"
    cancelled = "cancelled"


class ExceptionSeverity(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class ExceptionStatus(str, enum.Enum):
    open = "open"
    in_progress = "in_progress"
    resolved = "resolved"
    closed = "closed"


class ExceptionCategory(str, enum.Enum):
    delay = "delay"
    missing_scan = "missing_scan"
    overweight = "overweight"
    route_deviation = "route_deviation"
    customs_hold = "customs_hold"
    damaged_goods = "damaged_goods"
    missing_document = "missing_document"
    inactive_vehicle = "inactive_vehicle"
    missed_eta = "missed_eta"
    warehouse_overflow = "warehouse_overflow"
    other = "other"


class Shipment(Base):
    __tablename__ = "shipments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    shipment_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    origin_country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    destination_country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    origin_location: Mapped[str] = mapped_column(String(300), nullable=False)
    destination_location: Mapped[str] = mapped_column(String(300), nullable=False)
    mode_of_transport: Mapped[TransportMode] = mapped_column(
        SAEnum(TransportMode), nullable=False, default=TransportMode.sea
    )
    priority: Mapped[ShipmentPriority] = mapped_column(
        SAEnum(ShipmentPriority), nullable=False, default=ShipmentPriority.normal
    )
    current_stage: Mapped[ShipmentStage] = mapped_column(
        SAEnum(ShipmentStage), nullable=False, default=ShipmentStage.order_created
    )
    status: Mapped[ShipmentStatus] = mapped_column(
        SAEnum(ShipmentStatus), nullable=False, default=ShipmentStatus.active
    )
    eta: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    delay_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    assigned_manager_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    region_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("regions.id"), nullable=True)
    country_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("countries.id"), nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_by_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    customer: Mapped["Customer"] = relationship("Customer", back_populates="shipments")
    origin_country: Mapped["Country"] = relationship("Country", foreign_keys=[origin_country_id])
    destination_country: Mapped["Country"] = relationship("Country", foreign_keys=[destination_country_id])
    region: Mapped[Optional["Region"]] = relationship("Region")
    goods: Mapped[List["Goods"]] = relationship("Goods", back_populates="shipment")
    containers: Mapped[List["Container"]] = relationship("Container", back_populates="shipment")
    events: Mapped[List["ShipmentEvent"]] = relationship(
        "ShipmentEvent", back_populates="shipment", order_by="ShipmentEvent.timestamp"
    )
    documents: Mapped[List["Document"]] = relationship("Document", back_populates="shipment")
    invoices: Mapped[List["Invoice"]] = relationship("Invoice", back_populates="shipment")
    exceptions: Mapped[List["Exception"]] = relationship("Exception", back_populates="shipment")


class Goods(Base):
    __tablename__ = "goods"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    goods_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    shipment_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=True)
    container_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("containers.id"), nullable=True)
    origin_country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    destination_country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    weight_kg: Mapped[float] = mapped_column(Numeric(10, 3), nullable=False, default=0)
    volume_cbm: Mapped[float] = mapped_column(Numeric(10, 3), nullable=False, default=0)
    declared_value: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False, default=0)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="USD")
    current_status: Mapped[GoodsStatus] = mapped_column(
        SAEnum(GoodsStatus), nullable=False, default=GoodsStatus.registered
    )
    current_location: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    is_hazardous: Mapped[bool] = mapped_column(Boolean, default=False)
    is_fragile: Mapped[bool] = mapped_column(Boolean, default=False)
    last_updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    shipment: Mapped[Optional["Shipment"]] = relationship("Shipment", back_populates="goods")
    container: Mapped[Optional["Container"]] = relationship("Container", back_populates="goods")


class Container(Base):
    __tablename__ = "containers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    container_number: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    seal_number: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    type: Mapped[ContainerType] = mapped_column(SAEnum(ContainerType), nullable=False, default=ContainerType.gp_20)
    max_weight_kg: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    max_volume_cbm: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    current_weight_kg: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    current_volume_cbm: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    shipment_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=True)
    vessel_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("vessels.id"), nullable=True)
    vehicle_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("vehicles.id"), nullable=True)
    current_status: Mapped[ContainerStatus] = mapped_column(
        SAEnum(ContainerStatus), nullable=False, default=ContainerStatus.empty
    )
    current_location: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    eta: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    shipment: Mapped[Optional["Shipment"]] = relationship("Shipment", back_populates="containers")
    vessel: Mapped[Optional["Vessel"]] = relationship("Vessel", back_populates="containers")
    goods: Mapped[List["Goods"]] = relationship("Goods", back_populates="container")


class ShipmentEvent(Base):
    __tablename__ = "shipment_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    shipment_id: Mapped[int] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=False)
    container_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("containers.id"), nullable=True)
    goods_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("goods.id"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    stage: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    location: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    actor_user_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True
    )

    shipment: Mapped["Shipment"] = relationship("Shipment", back_populates="events")


class Document(Base):
    __tablename__ = "documents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    shipment_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=True)
    goods_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("goods.id"), nullable=True)
    container_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("containers.id"), nullable=True)
    document_type: Mapped[DocumentType] = mapped_column(SAEnum(DocumentType), nullable=False)
    file_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    file_name: Mapped[str] = mapped_column(String(300), nullable=False)
    file_size_bytes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    uploaded_by: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    approval_status: Mapped[ApprovalStatus] = mapped_column(
        SAEnum(ApprovalStatus), nullable=False, default=ApprovalStatus.pending
    )
    approved_by: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    version: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    shipment: Mapped[Optional["Shipment"]] = relationship("Shipment", back_populates="documents")


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    invoice_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    shipment_id: Mapped[int] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=False)
    customer_id: Mapped[int] = mapped_column(Integer, ForeignKey("customers.id"), nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False, default=0)
    currency: Mapped[str] = mapped_column(String(3), nullable=False, default="USD")
    status: Mapped[InvoiceStatus] = mapped_column(
        SAEnum(InvoiceStatus), nullable=False, default=InvoiceStatus.draft
    )
    due_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    paid_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    line_items: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    shipment: Mapped["Shipment"] = relationship("Shipment", back_populates="invoices")


class Exception(Base):
    __tablename__ = "exceptions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    exception_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    entity_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    shipment_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("shipments.id"), nullable=True)
    severity: Mapped[ExceptionSeverity] = mapped_column(
        SAEnum(ExceptionSeverity), nullable=False, default=ExceptionSeverity.medium
    )
    category: Mapped[ExceptionCategory] = mapped_column(
        SAEnum(ExceptionCategory), nullable=False, default=ExceptionCategory.other
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    assigned_to_user_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    status: Mapped[ExceptionStatus] = mapped_column(
        SAEnum(ExceptionStatus), nullable=False, default=ExceptionStatus.open
    )
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    resolution_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    shipment: Mapped[Optional["Shipment"]] = relationship("Shipment", back_populates="exceptions")


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(300), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    type: Mapped[str] = mapped_column(String(50), nullable=False, default="info")
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    related_entity_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    related_entity_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


# Deferred imports to avoid circular refs
from app.models.master import Customer, Country, Region, Vessel  # noqa: E402, F401
