from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.master import PortType, TransportMode, VehicleType, VehicleStatus, CustomerTier, VesselStatus


# ---- Region ----
class RegionCreate(BaseModel):
    name: str
    description: Optional[str] = None
    manager_user_id: Optional[int] = None


class RegionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    manager_user_id: Optional[int] = None


class RegionResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    manager_user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Country ----
class CountryCreate(BaseModel):
    code: str
    name: str
    region_id: Optional[int] = None


class CountryUpdate(BaseModel):
    name: Optional[str] = None
    region_id: Optional[int] = None


class CountryResponse(BaseModel):
    id: int
    code: str
    name: str
    region_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Warehouse ----
class WarehouseCreate(BaseModel):
    code: str
    name: str
    country_id: int
    region_id: Optional[int] = None
    address: Optional[str] = None
    capacity_cbm: float = 0
    manager_user_id: Optional[int] = None


class WarehouseUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    capacity_cbm: Optional[float] = None
    current_utilization_cbm: Optional[float] = None
    manager_user_id: Optional[int] = None
    is_active: Optional[bool] = None


class WarehouseResponse(BaseModel):
    id: int
    code: str
    name: str
    country_id: int
    region_id: Optional[int] = None
    address: Optional[str] = None
    capacity_cbm: float
    current_utilization_cbm: float
    utilization_percent: float
    manager_user_id: Optional[int] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Port ----
class PortCreate(BaseModel):
    code: str
    name: str
    country_id: int
    type: PortType = PortType.sea


class PortResponse(BaseModel):
    id: int
    code: str
    name: str
    country_id: int
    type: PortType
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Route ----
class RouteCreate(BaseModel):
    name: str
    origin_port_id: int
    destination_port_id: int
    mode: TransportMode
    estimated_transit_days: int = 1


class RouteResponse(BaseModel):
    id: int
    name: str
    origin_port_id: int
    destination_port_id: int
    mode: TransportMode
    estimated_transit_days: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Employee ----
class EmployeeCreate(BaseModel):
    employee_number: str
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str
    country_id: Optional[int] = None
    region_id: Optional[int] = None
    warehouse_id: Optional[int] = None


class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    country_id: Optional[int] = None
    region_id: Optional[int] = None
    warehouse_id: Optional[int] = None
    is_active: Optional[bool] = None


class EmployeeResponse(BaseModel):
    id: int
    employee_number: str
    first_name: str
    last_name: str
    full_name: str
    email: str
    phone: Optional[str] = None
    role: str
    country_id: Optional[int] = None
    region_id: Optional[int] = None
    warehouse_id: Optional[int] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Customer ----
class CustomerCreate(BaseModel):
    company_name: str
    contact_name: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None
    country_id: Optional[int] = None
    tier: CustomerTier = CustomerTier.standard
    credit_limit: float = 0


class CustomerUpdate(BaseModel):
    company_name: Optional[str] = None
    contact_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    country_id: Optional[int] = None
    tier: Optional[CustomerTier] = None
    credit_limit: Optional[float] = None
    is_active: Optional[bool] = None


class CustomerResponse(BaseModel):
    id: int
    customer_number: str
    company_name: str
    contact_name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    country_id: Optional[int] = None
    tier: CustomerTier
    credit_limit: float
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Vessel ----
class VesselCreate(BaseModel):
    name: str
    imo_number: str
    flag_country_id: Optional[int] = None
    capacity_teu: int = 0
    current_port_id: Optional[int] = None
    status: VesselStatus = VesselStatus.in_port


class VesselUpdate(BaseModel):
    name: Optional[str] = None
    current_port_id: Optional[int] = None
    status: Optional[VesselStatus] = None
    eta: Optional[datetime] = None


class VesselResponse(BaseModel):
    id: int
    name: str
    imo_number: str
    flag_country_id: Optional[int] = None
    capacity_teu: int
    current_port_id: Optional[int] = None
    status: VesselStatus
    eta: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Vehicle ----
class VehicleCreate(BaseModel):
    plate_number: str
    type: VehicleType = VehicleType.truck
    capacity_kg: float = 0
    country_id: Optional[int] = None
    region_id: Optional[int] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None


class VehicleUpdate(BaseModel):
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    status: Optional[VehicleStatus] = None
    is_active: Optional[bool] = None


class VehicleResponse(BaseModel):
    id: int
    plate_number: str
    type: VehicleType
    capacity_kg: float
    country_id: Optional[int] = None
    region_id: Optional[int] = None
    driver_name: Optional[str] = None
    driver_phone: Optional[str] = None
    status: VehicleStatus
    created_at: datetime

    class Config:
        from_attributes = True
