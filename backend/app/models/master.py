from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Numeric, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base
import enum


class PortType(str, enum.Enum):
    sea = "sea"
    air = "air"
    road = "road"
    rail = "rail"


class TransportMode(str, enum.Enum):
    sea = "sea"
    air = "air"
    road = "road"
    rail = "rail"
    multimodal = "multimodal"


class VehicleType(str, enum.Enum):
    truck = "truck"
    van = "van"
    container_truck = "container_truck"
    flatbed = "flatbed"
    reefer_truck = "reefer_truck"


class CustomerTier(str, enum.Enum):
    standard = "standard"
    silver = "silver"
    gold = "gold"
    platinum = "platinum"


class VesselStatus(str, enum.Enum):
    in_port = "in_port"
    at_sea = "at_sea"
    loading = "loading"
    unloading = "unloading"
    maintenance = "maintenance"


class VehicleStatus(str, enum.Enum):
    available = "available"
    in_transit = "in_transit"
    maintenance = "maintenance"
    inactive = "inactive"


class Region(Base):
    __tablename__ = "regions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    manager_user_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    countries: Mapped[list["Country"]] = relationship("Country", back_populates="region")
    warehouses: Mapped[list["Warehouse"]] = relationship("Warehouse", back_populates="region")


class Country(Base):
    __tablename__ = "countries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(3), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    region_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("regions.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    region: Mapped[Optional["Region"]] = relationship("Region", back_populates="countries")
    warehouses: Mapped[list["Warehouse"]] = relationship("Warehouse", back_populates="country")
    ports: Mapped[list["Port"]] = relationship("Port", back_populates="country")


class Warehouse(Base):
    __tablename__ = "warehouses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    region_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("regions.id"), nullable=True
    )
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    capacity_cbm: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False, default=0)
    current_utilization_cbm: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False, default=0)
    manager_user_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("users.id"), nullable=True
    )
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    country: Mapped["Country"] = relationship("Country", back_populates="warehouses")
    region: Mapped[Optional["Region"]] = relationship("Region", back_populates="warehouses")

    @property
    def utilization_percent(self) -> float:
        if self.capacity_cbm == 0:
            return 0
        return round((float(self.current_utilization_cbm) / float(self.capacity_cbm)) * 100, 1)


class Port(Base):
    __tablename__ = "ports"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    code: Mapped[str] = mapped_column(String(10), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    country_id: Mapped[int] = mapped_column(Integer, ForeignKey("countries.id"), nullable=False)
    type: Mapped[PortType] = mapped_column(SAEnum(PortType), nullable=False, default=PortType.sea)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    country: Mapped["Country"] = relationship("Country", back_populates="ports")


class Route(Base):
    __tablename__ = "routes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    origin_port_id: Mapped[int] = mapped_column(Integer, ForeignKey("ports.id"), nullable=False)
    destination_port_id: Mapped[int] = mapped_column(Integer, ForeignKey("ports.id"), nullable=False)
    mode: Mapped[TransportMode] = mapped_column(SAEnum(TransportMode), nullable=False)
    estimated_transit_days: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    origin_port: Mapped["Port"] = relationship("Port", foreign_keys=[origin_port_id])
    destination_port: Mapped["Port"] = relationship("Port", foreign_keys=[destination_port_id])


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    employee_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    country_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("countries.id"), nullable=True)
    region_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("regions.id"), nullable=True)
    warehouse_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("warehouses.id"), nullable=True)
    user_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    country: Mapped[Optional["Country"]] = relationship("Country")
    region: Mapped[Optional["Region"]] = relationship("Region")

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"


class Customer(Base):
    __tablename__ = "customers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    customer_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    company_name: Mapped[str] = mapped_column(String(200), nullable=False)
    contact_name: Mapped[str] = mapped_column(String(200), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    country_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("countries.id"), nullable=True)
    tier: Mapped[CustomerTier] = mapped_column(SAEnum(CustomerTier), nullable=False, default=CustomerTier.standard)
    credit_limit: Mapped[float] = mapped_column(Numeric(15, 2), nullable=False, default=0)
    user_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id"), nullable=True)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    country: Mapped[Optional["Country"]] = relationship("Country")
    shipments: Mapped[list["Shipment"]] = relationship("Shipment", back_populates="customer")


class Vessel(Base):
    __tablename__ = "vessels"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    imo_number: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    flag_country_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("countries.id"), nullable=True)
    capacity_teu: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    current_port_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("ports.id"), nullable=True)
    status: Mapped[VesselStatus] = mapped_column(SAEnum(VesselStatus), nullable=False, default=VesselStatus.in_port)
    eta: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    flag_country: Mapped[Optional["Country"]] = relationship("Country", foreign_keys=[flag_country_id])
    current_port: Mapped[Optional["Port"]] = relationship("Port", foreign_keys=[current_port_id])
    containers: Mapped[list["Container"]] = relationship("Container", back_populates="vessel")


class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    plate_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    type: Mapped[VehicleType] = mapped_column(SAEnum(VehicleType), nullable=False, default=VehicleType.truck)
    capacity_kg: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    country_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("countries.id"), nullable=True)
    region_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("regions.id"), nullable=True)
    driver_name: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    driver_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    status: Mapped[VehicleStatus] = mapped_column(SAEnum(VehicleStatus), nullable=False, default=VehicleStatus.available)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    country: Mapped[Optional["Country"]] = relationship("Country")
    region: Mapped[Optional["Region"]] = relationship("Region")


# Forward reference needed for Vessel/Container
from app.models.shipment import Shipment, Container  # noqa: E402, F401
