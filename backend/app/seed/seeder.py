"""
Database seeder — creates realistic sample data for all dashboards.
Run via: python -m app.seed.seeder
"""
import asyncio
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import AsyncSessionLocal, create_tables
from app.core.security import hash_password
from app.models.user import User, Role
from app.models.master import Region, Country, Warehouse, Port, Route, Employee, Customer, Vessel, Vehicle
from app.models.shipment import (
    Shipment, Goods, Container, ShipmentEvent, Invoice, LogisticException as ShipmentException,
    ShipmentStage, ShipmentStatus, ShipmentPriority, TransportMode,
    GoodsStatus, ContainerStatus, ContainerType,
    InvoiceStatus, ExceptionSeverity, ExceptionCategory, ExceptionStatus,
)
from app.models.master import PortType, VehicleType, VehicleStatus, CustomerTier, VesselStatus
import random


ROLES_DATA = [
    {"name": "super_admin", "description": "Platform super administrator"},
    {"name": "admin", "description": "Company administrator"},
    {"name": "country_admin", "description": "Country-level administrator"},
    {"name": "regional_manager", "description": "Regional operations manager"},
    {"name": "operations_manager", "description": "Shipment operations manager"},
    {"name": "warehouse_manager", "description": "Warehouse operations manager"},
    {"name": "transport_manager", "description": "Transport and vehicle manager"},
    {"name": "finance_manager", "description": "Finance and billing manager"},
    {"name": "support_agent", "description": "Customer support agent"},
    {"name": "customer", "description": "External customer user"},
]

REGIONS_DATA = [
    {"name": "South Asia", "description": "India, Sri Lanka, Bangladesh, Nepal"},
    {"name": "Southeast Asia", "description": "Singapore, Malaysia, Thailand, Vietnam"},
    {"name": "Middle East", "description": "UAE, Saudi Arabia, Qatar, Kuwait"},
    {"name": "Europe", "description": "Germany, Netherlands, UK, France"},
]

COUNTRIES_DATA = [
    {"code": "IND", "name": "India", "region": "South Asia"},
    {"code": "SGP", "name": "Singapore", "region": "Southeast Asia"},
    {"code": "ARE", "name": "United Arab Emirates", "region": "Middle East"},
    {"code": "DEU", "name": "Germany", "region": "Europe"},
    {"code": "USA", "name": "United States", "region": "Europe"},
    {"code": "CHN", "name": "China", "region": "Southeast Asia"},
    {"code": "GBR", "name": "United Kingdom", "region": "Europe"},
    {"code": "MYS", "name": "Malaysia", "region": "Southeast Asia"},
]


async def seed(db: AsyncSession):
    print("🌱 Starting Z-XPORT seed...")

    # --- Roles ---
    print("  Creating roles...")
    roles = {}
    for r in ROLES_DATA:
        existing = (await db.execute(select(Role).where(Role.name == r["name"]))).scalar_one_or_none()
        if not existing:
            role = Role(**r)
            db.add(role)
            await db.flush()
            roles[r["name"]] = role
        else:
            roles[r["name"]] = existing
    await db.commit()

    # --- Regions ---
    print("  Creating regions...")
    region_map = {}
    for r in REGIONS_DATA:
        existing = (await db.execute(select(Region).where(Region.name == r["name"]))).scalar_one_or_none()
        if not existing:
            region = Region(name=r["name"], description=r["description"])
            db.add(region)
            await db.flush()
            region_map[r["name"]] = region
        else:
            region_map[r["name"]] = existing
    await db.commit()

    # --- Countries ---
    print("  Creating countries...")
    country_map = {}
    for c in COUNTRIES_DATA:
        existing = (await db.execute(select(Country).where(Country.code == c["code"]))).scalar_one_or_none()
        if not existing:
            country = Country(
                code=c["code"],
                name=c["name"],
                region_id=region_map[c["region"]].id,
            )
            db.add(country)
            await db.flush()
            country_map[c["code"]] = country
        else:
            country_map[c["code"]] = existing
    await db.commit()

    # --- Warehouses ---
    print("  Creating warehouses...")
    warehouses_data = [
        {"code": "WH-MUM", "name": "Mumbai Central Warehouse", "country": "IND", "capacity_cbm": 50000, "used": 32000},
        {"code": "WH-DEL", "name": "Delhi NCR Distribution Center", "country": "IND", "capacity_cbm": 35000, "used": 18000},
        {"code": "WH-SGP", "name": "Singapore Hub Warehouse", "country": "SGP", "capacity_cbm": 80000, "used": 65000},
        {"code": "WH-DXB", "name": "Dubai Logistics Park", "country": "ARE", "capacity_cbm": 60000, "used": 42000},
        {"code": "WH-HAM", "name": "Hamburg Port Warehouse", "country": "DEU", "capacity_cbm": 40000, "used": 28000},
    ]
    wh_list = []
    for w in warehouses_data:
        existing = (await db.execute(select(Warehouse).where(Warehouse.code == w["code"]))).scalar_one_or_none()
        if not existing:
            wh = Warehouse(
                code=w["code"],
                name=w["name"],
                country_id=country_map[w["country"]].id,
                capacity_cbm=w["capacity_cbm"],
                current_utilization_cbm=w["used"],
            )
            db.add(wh)
            await db.flush()
            wh_list.append(wh)
        else:
            wh_list.append(existing)
    await db.commit()

    # --- Ports ---
    print("  Creating ports...")
    ports_data = [
        {"code": "INNSA", "name": "Nhava Sheva (JNPT)", "country": "IND", "type": PortType.sea},
        {"code": "INMAA", "name": "Chennai Port", "country": "IND", "type": PortType.sea},
        {"code": "SGSIN", "name": "Port of Singapore", "country": "SGP", "type": PortType.sea},
        {"code": "AEJEA", "name": "Jebel Ali Port, Dubai", "country": "ARE", "type": PortType.sea},
        {"code": "DEHAM", "name": "Port of Hamburg", "country": "DEU", "type": PortType.sea},
        {"code": "INMAA-AIR", "name": "Chennai International Airport", "country": "IND", "type": PortType.air},
        {"code": "INBOM-AIR", "name": "Mumbai Chhatrapati Shivaji Airport", "country": "IND", "type": PortType.air},
    ]
    port_map = {}
    for p in ports_data:
        existing = (await db.execute(select(Port).where(Port.code == p["code"]))).scalar_one_or_none()
        if not existing:
            port = Port(code=p["code"], name=p["name"], country_id=country_map[p["country"]].id, type=p["type"])
            db.add(port)
            await db.flush()
            port_map[p["code"]] = port
        else:
            port_map[p["code"]] = existing
    await db.commit()

    # --- Vessels ---
    print("  Creating vessels...")
    vessels_data = [
        {"name": "MV Rhenus Pioneer", "imo": "IMO9876543", "capacity": 8000},
        {"name": "MV Asia Express", "imo": "IMO8765432", "capacity": 12000},
        {"name": "MV Global Harmony", "imo": "IMO7654321", "capacity": 6500},
    ]
    vessel_list = []
    for v in vessels_data:
        existing = (await db.execute(select(Vessel).where(Vessel.imo_number == v["imo"]))).scalar_one_or_none()
        if not existing:
            vessel = Vessel(
                name=v["name"],
                imo_number=v["imo"],
                flag_country_id=country_map["SGP"].id,
                capacity_teu=v["capacity"],
                current_port_id=port_map["SGSIN"].id,
                status=VesselStatus.in_port,
            )
            db.add(vessel)
            await db.flush()
            vessel_list.append(vessel)
        else:
            vessel_list.append(existing)
    await db.commit()

    # --- Vehicles ---
    print("  Creating vehicles...")
    vehicles_data = [
        {"plate": "MH01-AB-1234", "country": "IND", "driver": "Ravi Kumar"},
        {"plate": "MH02-CD-5678", "country": "IND", "driver": "Suresh Patel"},
        {"plate": "KA03-EF-9012", "country": "IND", "driver": "Anand Singh"},
        {"plate": "DL04-GH-3456", "country": "IND", "driver": "Manish Sharma"},
    ]
    for v in vehicles_data:
        existing = (await db.execute(select(Vehicle).where(Vehicle.plate_number == v["plate"]))).scalar_one_or_none()
        if not existing:
            vehicle = Vehicle(
                plate_number=v["plate"],
                type=VehicleType.container_truck,
                capacity_kg=25000,
                country_id=country_map[v["country"]].id,
                driver_name=v["driver"],
                status=VehicleStatus.available,
            )
            db.add(vehicle)
    await db.commit()

    # --- Super Admin User ---
    print("  Creating users...")
    existing_super = (await db.execute(select(User).where(User.email == "superadmin@zxport.com"))).scalar_one_or_none()
    if not existing_super:
        super_user = User(
            email="superadmin@zxport.com",
            hashed_password=hash_password("Admin@123"),
            first_name="Super",
            last_name="Admin",
            role="super_admin",
            is_active=True,
            is_superuser=True,
        )
        db.add(super_user)

    existing_admin = (await db.execute(select(User).where(User.email == "admin@zxport.com"))).scalar_one_or_none()
    if not existing_admin:
        admin_user = User(
            email="admin@zxport.com",
            hashed_password=hash_password("Admin@123"),
            first_name="Platform",
            last_name="Admin",
            role="admin",
            is_active=True,
        )
        db.add(admin_user)

    existing_ops = (await db.execute(select(User).where(User.email == "ops@zxport.com"))).scalar_one_or_none()
    if not existing_ops:
        ops_user = User(
            email="ops@zxport.com",
            hashed_password=hash_password("Admin@123"),
            first_name="Operations",
            last_name="Manager",
            role="operations_manager",
            is_active=True,
        )
        db.add(ops_user)

    existing_wm = (await db.execute(select(User).where(User.email == "warehouse@zxport.com"))).scalar_one_or_none()
    if not existing_wm:
        wm_user = User(
            email="warehouse@zxport.com",
            hashed_password=hash_password("Admin@123"),
            first_name="Warehouse",
            last_name="Manager",
            role="warehouse_manager",
            warehouse_id=wh_list[0].id if wh_list else None,
            is_active=True,
        )
        db.add(wm_user)

    await db.commit()

    # --- Customers ---
    print("  Creating customers...")
    customers_data = [
        {"company": "Tata Steel Ltd.", "contact": "Rajesh Mehta", "email": "logistics@tatasteel.com", "country": "IND", "tier": CustomerTier.platinum},
        {"company": "Infosys Technologies", "contact": "Priya Krishnan", "email": "supply@infosys.com", "country": "IND", "tier": CustomerTier.gold},
        {"company": "Asian Paints Ltd.", "contact": "Sunita Rao", "email": "imports@asianpaints.com", "country": "IND", "tier": CustomerTier.gold},
        {"company": "Mahindra Logistics", "contact": "Vikram Singh", "email": "ops@mahindralog.com", "country": "IND", "tier": CustomerTier.silver},
        {"company": "Globex Trading GmbH", "contact": "Klaus Mueller", "email": "trade@globex.de", "country": "DEU", "tier": CustomerTier.standard},
    ]
    customer_list = []
    cust_num = 1001
    for c in customers_data:
        existing = (await db.execute(select(Customer).where(Customer.email == c["email"]))).scalar_one_or_none()
        if not existing:
            customer = Customer(
                customer_number=f"CUST{cust_num}",
                company_name=c["company"],
                contact_name=c["contact"],
                email=c["email"],
                country_id=country_map[c["country"]].id,
                tier=c["tier"],
                credit_limit=500000,
            )
            db.add(customer)
            await db.flush()
            customer_list.append(customer)
        else:
            customer_list.append(existing)
        cust_num += 1

        # Create customer user
        user_email = f"user.{c['email']}"
        existing_user = (await db.execute(select(User).where(User.email == c["email"]))).scalar_one_or_none()
        if not existing_user:
            cust_user = User(
                email=c["email"],
                hashed_password=hash_password("Customer@123"),
                first_name=c["contact"].split()[0],
                last_name=c["contact"].split()[-1],
                role="customer",
                customer_id=customer_list[-1].id,
                is_active=True,
            )
            db.add(cust_user)

    await db.commit()

    # --- Shipments ---
    print("  Creating shipments with workflow events...")
    stages_progression = [
        (ShipmentStage.order_created, "ORDER_CREATED", "Mumbai"),
        (ShipmentStage.goods_registered, "GOODS_REGISTERED", "Mumbai"),
        (ShipmentStage.pickup_scheduled, "PICKUP_SCHEDULED", "Mumbai"),
        (ShipmentStage.picked_up, "PICKED_UP", "Mumbai Gateway"),
        (ShipmentStage.arrived_at_warehouse, "WAREHOUSE_ARRIVED", "JNPT Warehouse"),
        (ShipmentStage.packed, "PACKED", "JNPT Warehouse"),
        (ShipmentStage.container_assigned, "CONTAINER_ASSIGNED", "JNPT"),
        (ShipmentStage.gate_in, "GATE_IN", "JNPT Gate 4"),
    ]

    shipments_seed = [
        {
            "customer_idx": 0, "origin": "IND", "dest": "DEU",
            "orig_loc": "Mumbai, India", "dest_loc": "Hamburg, Germany",
            "mode": TransportMode.sea, "stage_count": 8, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.high,
        },
        {
            "customer_idx": 1, "origin": "IND", "dest": "SGP",
            "orig_loc": "Pune, India", "dest_loc": "Singapore Port",
            "mode": TransportMode.sea, "stage_count": 6, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.normal,
        },
        {
            "customer_idx": 2, "origin": "IND", "dest": "ARE",
            "orig_loc": "Chennai, India", "dest_loc": "Dubai, UAE",
            "mode": TransportMode.sea, "stage_count": 12, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.critical,
        },
        {
            "customer_idx": 3, "origin": "IND", "dest": "GBR",
            "orig_loc": "Delhi, India", "dest_loc": "London, UK",
            "mode": TransportMode.air, "stage_count": 4, "status": ShipmentStatus.delayed,
            "priority": ShipmentPriority.high,
        },
        {
            "customer_idx": 4, "origin": "DEU", "dest": "IND",
            "orig_loc": "Hamburg, Germany", "dest_loc": "Mumbai, India",
            "mode": TransportMode.sea, "stage_count": 16, "status": ShipmentStatus.completed,
            "priority": ShipmentPriority.normal,
        },
        {
            "customer_idx": 0, "origin": "IND", "dest": "CHN",
            "orig_loc": "Bangalore, India", "dest_loc": "Shanghai, China",
            "mode": TransportMode.sea, "stage_count": 3, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.normal,
        },
        {
            "customer_idx": 1, "origin": "SGP", "dest": "IND",
            "orig_loc": "Singapore", "dest_loc": "Chennai, India",
            "mode": TransportMode.sea, "stage_count": 5, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.high,
        },
        {
            "customer_idx": 2, "origin": "IND", "dest": "MYS",
            "orig_loc": "Hyderabad, India", "dest_loc": "Kuala Lumpur, Malaysia",
            "mode": TransportMode.air, "stage_count": 2, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.low,
        },
        {
            "customer_idx": 3, "origin": "ARE", "dest": "IND",
            "orig_loc": "Dubai, UAE", "dest_loc": "Mumbai, India",
            "mode": TransportMode.sea, "stage_count": 9, "status": ShipmentStatus.on_hold,
            "priority": ShipmentPriority.high,
        },
        {
            "customer_idx": 4, "origin": "DEU", "dest": "SGP",
            "orig_loc": "Berlin, Germany", "dest_loc": "Singapore",
            "mode": TransportMode.sea, "stage_count": 11, "status": ShipmentStatus.active,
            "priority": ShipmentPriority.normal,
        },
    ]

    shp_num = 10000001
    all_stages = list(ShipmentStage)

    for i, s_data in enumerate(shipments_seed):
        num = f"SHP{shp_num + i}"
        existing = (await db.execute(select(Shipment).where(Shipment.shipment_number == num))).scalar_one_or_none()
        if existing:
            continue

        customer = customer_list[s_data["customer_idx"]]
        stage_idx = min(s_data["stage_count"] - 1, len(all_stages) - 1)
        current_stage = all_stages[stage_idx]

        shipment = Shipment(
            shipment_number=num,
            customer_id=customer.id,
            origin_country_id=country_map[s_data["origin"]].id,
            destination_country_id=country_map[s_data["dest"]].id,
            origin_location=s_data["orig_loc"],
            destination_location=s_data["dest_loc"],
            mode_of_transport=s_data["mode"],
            priority=s_data["priority"],
            current_stage=current_stage,
            status=s_data["status"],
            eta=datetime.now(timezone.utc) + timedelta(days=random.randint(5, 45)),
            region_id=list(region_map.values())[i % len(region_map)].id,
            country_id=country_map[s_data["origin"]].id,
        )
        db.add(shipment)
        await db.flush()

        # Create progressive events
        base_time = datetime.now(timezone.utc) - timedelta(days=s_data["stage_count"] * 2)
        for j in range(min(s_data["stage_count"], len(stages_progression))):
            stage, event_type, location = stages_progression[j]
            event = ShipmentEvent(
                shipment_id=shipment.id,
                event_type=event_type,
                stage=stage.value,
                location=location,
                description=f"Shipment {event_type.replace('_', ' ').title()}",
                timestamp=base_time + timedelta(days=j * 2),
            )
            db.add(event)

        # Add invoice for each shipment
        invoice = Invoice(
            invoice_number=f"INV{shp_num + i}",
            shipment_id=shipment.id,
            customer_id=customer.id,
            amount=random.uniform(5000, 150000),
            currency="USD",
            status=InvoiceStatus.sent if i % 3 != 0 else InvoiceStatus.paid,
            due_date=datetime.now(timezone.utc) + timedelta(days=30),
            line_items={
                "freight": random.uniform(3000, 80000),
                "handling": random.uniform(500, 5000),
                "customs": random.uniform(200, 3000),
            }
        )
        db.add(invoice)

    await db.commit()

    # --- Exceptions ---
    print("  Creating sample exceptions...")
    exc_data = [
        {"entity": "shipment", "entity_id": 1, "severity": ExceptionSeverity.high, "cat": ExceptionCategory.delay, "desc": "Shipment missed scheduled pickup window by 24 hours"},
        {"entity": "container", "entity_id": 1, "severity": ExceptionSeverity.critical, "cat": ExceptionCategory.overweight, "desc": "Container ZCSU1234567 exceeds maximum weight limit by 2.3 tonnes"},
        {"entity": "shipment", "entity_id": 3, "severity": ExceptionSeverity.medium, "cat": ExceptionCategory.missing_document, "desc": "Bill of Lading missing for shipment SHP10000003"},
        {"entity": "shipment", "entity_id": 4, "severity": ExceptionSeverity.high, "cat": ExceptionCategory.customs_hold, "desc": "Customs authority placed hold pending additional documentation"},
        {"entity": "vehicle", "entity_id": 1, "severity": ExceptionSeverity.low, "cat": ExceptionCategory.inactive_vehicle, "desc": "Vehicle MH01-AB-1234 has been inactive for 48 hours"},
    ]

    exc_num = 1001
    for e in exc_data:
        existing = (await db.execute(select(ShipmentException).where(ShipmentException.exception_number == f"EXC{exc_num}"))).scalar_one_or_none()
        if not existing:
            exc = ShipmentException(
                exception_number=f"EXC{exc_num}",
                entity_type=e["entity"],
                entity_id=e["entity_id"],
                severity=e["severity"],
                category=e["cat"],
                description=e["desc"],
                status=ExceptionStatus.open,
            )
            db.add(exc)
        exc_num += 1

    await db.commit()
    print("✅ Seed complete! Default credentials:")
    print("   superadmin@zxport.com / Admin@123")
    print("   admin@zxport.com / Admin@123")
    print("   ops@zxport.com / Admin@123")
    print("   warehouse@zxport.com / Admin@123")
    print("   logistics@tatasteel.com / Customer@123")


async def main():
    await create_tables()
    async with AsyncSessionLocal() as db:
        await seed(db)


if __name__ == "__main__":
    asyncio.run(main())
