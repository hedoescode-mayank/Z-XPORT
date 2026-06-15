from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.dependencies import get_current_user, RequireAdmin, RequireStaff
from app.models.user import User
from app.models.master import (
    Region, Country, Warehouse, Port, Route, Employee, Customer, Vessel, Vehicle
)
from app.schemas.master import (
    RegionCreate, RegionUpdate, RegionResponse,
    CountryCreate, CountryUpdate, CountryResponse,
    WarehouseCreate, WarehouseUpdate, WarehouseResponse,
    PortCreate, PortResponse,
    RouteCreate, RouteResponse,
    EmployeeCreate, EmployeeUpdate, EmployeeResponse,
    CustomerCreate, CustomerUpdate, CustomerResponse,
    VesselCreate, VesselUpdate, VesselResponse,
    VehicleCreate, VehicleUpdate, VehicleResponse,
)
from datetime import datetime, timezone
import random
import string

router = APIRouter(tags=["Master Data"])


def gen_number(prefix: str, n: int = 8) -> str:
    return f"{prefix}{''.join(random.choices(string.digits, k=n))}"


# ---- Regions ----
@router.get("/regions", response_model=List[RegionResponse])
async def list_regions(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Region))
    return result.scalars().all()


@router.post("/regions", response_model=RegionResponse, status_code=201)
async def create_region(body: RegionCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    region = Region(**body.model_dump())
    db.add(region)
    await db.commit()
    await db.refresh(region)
    return region


@router.patch("/regions/{region_id}", response_model=RegionResponse)
async def update_region(region_id: int, body: RegionUpdate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    result = await db.execute(select(Region).where(Region.id == region_id))
    region = result.scalar_one_or_none()
    if not region:
        raise HTTPException(status_code=404, detail="Region not found")
    for key, value in body.model_dump(exclude_none=True).items():
        setattr(region, key, value)
    await db.commit()
    await db.refresh(region)
    return region


# ---- Countries ----
@router.get("/countries", response_model=List[CountryResponse])
async def list_countries(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Country))
    return result.scalars().all()


@router.post("/countries", response_model=CountryResponse, status_code=201)
async def create_country(body: CountryCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    country = Country(**body.model_dump())
    db.add(country)
    await db.commit()
    await db.refresh(country)
    return country


# ---- Warehouses ----
@router.get("/warehouses", response_model=List[WarehouseResponse])
async def list_warehouses(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Warehouse).where(Warehouse.is_active == True))
    return result.scalars().all()


@router.post("/warehouses", response_model=WarehouseResponse, status_code=201)
async def create_warehouse(body: WarehouseCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    wh = Warehouse(**body.model_dump())
    db.add(wh)
    await db.commit()
    await db.refresh(wh)
    return wh


@router.patch("/warehouses/{warehouse_id}", response_model=WarehouseResponse)
async def update_warehouse(warehouse_id: int, body: WarehouseUpdate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    result = await db.execute(select(Warehouse).where(Warehouse.id == warehouse_id))
    wh = result.scalar_one_or_none()
    if not wh:
        raise HTTPException(status_code=404, detail="Warehouse not found")
    for key, value in body.model_dump(exclude_none=True).items():
        setattr(wh, key, value)
    wh.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(wh)
    return wh


# ---- Ports ----
@router.get("/ports", response_model=List[PortResponse])
async def list_ports(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Port))
    return result.scalars().all()


@router.post("/ports", response_model=PortResponse, status_code=201)
async def create_port(body: PortCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    port = Port(**body.model_dump())
    db.add(port)
    await db.commit()
    await db.refresh(port)
    return port


# ---- Routes ----
@router.get("/routes", response_model=List[RouteResponse])
async def list_routes(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Route).where(Route.is_active == True))
    return result.scalars().all()


@router.post("/routes", response_model=RouteResponse, status_code=201)
async def create_route(body: RouteCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    route = Route(**body.model_dump())
    db.add(route)
    await db.commit()
    await db.refresh(route)
    return route


# ---- Employees ----
@router.get("/employees", response_model=List[EmployeeResponse])
async def list_employees(db: AsyncSession = Depends(get_db), _=Depends(RequireStaff)):
    result = await db.execute(select(Employee).where(Employee.is_active == True))
    return result.scalars().all()


@router.post("/employees", response_model=EmployeeResponse, status_code=201)
async def create_employee(body: EmployeeCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    emp = Employee(**body.model_dump())
    db.add(emp)
    await db.commit()
    await db.refresh(emp)
    return emp


# ---- Customers ----
@router.get("/customers", response_model=List[CustomerResponse])
async def list_customers(db: AsyncSession = Depends(get_db), _=Depends(RequireStaff)):
    result = await db.execute(select(Customer).where(Customer.is_active == True))
    return result.scalars().all()


@router.post("/customers", response_model=CustomerResponse, status_code=201)
async def create_customer(body: CustomerCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    customer_number = gen_number("CUST")
    customer = Customer(customer_number=customer_number, **body.model_dump())
    db.add(customer)
    await db.commit()
    await db.refresh(customer)
    return customer


@router.get("/customers/{customer_id}", response_model=CustomerResponse)
async def get_customer(customer_id: int, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Customer).where(Customer.id == customer_id))
    customer = result.scalar_one_or_none()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


# ---- Vessels ----
@router.get("/vessels", response_model=List[VesselResponse])
async def list_vessels(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Vessel))
    return result.scalars().all()


@router.post("/vessels", response_model=VesselResponse, status_code=201)
async def create_vessel(body: VesselCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    vessel = Vessel(**body.model_dump())
    db.add(vessel)
    await db.commit()
    await db.refresh(vessel)
    return vessel


@router.patch("/vessels/{vessel_id}", response_model=VesselResponse)
async def update_vessel(vessel_id: int, body: VesselUpdate, db: AsyncSession = Depends(get_db), _=Depends(RequireStaff)):
    result = await db.execute(select(Vessel).where(Vessel.id == vessel_id))
    vessel = result.scalar_one_or_none()
    if not vessel:
        raise HTTPException(status_code=404, detail="Vessel not found")
    for key, value in body.model_dump(exclude_none=True).items():
        setattr(vessel, key, value)
    vessel.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(vessel)
    return vessel


# ---- Vehicles ----
@router.get("/vehicles", response_model=List[VehicleResponse])
async def list_vehicles(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Vehicle))
    return result.scalars().all()


@router.post("/vehicles", response_model=VehicleResponse, status_code=201)
async def create_vehicle(body: VehicleCreate, db: AsyncSession = Depends(get_db), _=Depends(RequireAdmin)):
    vehicle = Vehicle(**body.model_dump())
    db.add(vehicle)
    await db.commit()
    await db.refresh(vehicle)
    return vehicle
