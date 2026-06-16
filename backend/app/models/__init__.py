"""
All SQLAlchemy models are imported here so that Alembic and create_tables()
can discover them via Base.metadata.
"""
from app.models.user import User, Role  # noqa: F401
from app.models.master import (  # noqa: F401
    Country, Region, Warehouse, Port, Route, Employee, Customer, Vessel, Vehicle
)
from app.models.shipment import (  # noqa: F401
    Shipment, Goods, Container, ShipmentEvent, Document, Invoice, LogisticException as ShipmentException, Notification
)
from app.models.audit import AuditLog, RefreshToken  # noqa: F401
