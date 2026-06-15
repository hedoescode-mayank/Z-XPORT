# Z-XPORT — Enterprise Logistics ERP & Visibility Platform

> A full-stack, production-grade logistics control tower built for global freight forwarding, container tracking, warehouse management, and multi-role operations.

---

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (includes Docker Compose)

### Start everything with one command

```bash
# Clone / navigate to project root
cd Z-XPORT

# Copy env file
copy .env.example .env

# Start all services (PostgreSQL, Redis, MinIO, Backend, Frontend)
docker-compose up --build
```

Services will be available at:

| Service | URL |
|---|---|
| **Frontend (Z-XPORT UI)** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **API Docs (Swagger)** | http://localhost:8000/docs |
| **MinIO Console** | http://localhost:9001 |
| **PostgreSQL** | localhost:5432 |

---

## 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| Super Admin | superadmin@zxport.com | Admin@123 |
| Admin | admin@zxport.com | Admin@123 |
| Operations Manager | ops@zxport.com | Admin@123 |
| Warehouse Manager | warehouse@zxport.com | Admin@123 |
| Customer (Tata Steel) | logistics@tatasteel.com | Customer@123 |

---

## 🏗️ Architecture

```
z-xport/
├── backend/                  # FastAPI Python backend
│   └── app/
│       ├── core/             # Config, DB, Security, Dependencies
│       ├── models/           # SQLAlchemy ORM models (20+ entities)
│       ├── schemas/          # Pydantic request/response schemas
│       ├── services/         # Business logic layer
│       ├── routers/          # API route handlers
│       ├── middleware/       # Audit logging middleware
│       ├── websocket/        # Real-time WebSocket hub
│       └── seed/             # Sample data seeder
├── frontend/                 # Next.js 14 TypeScript frontend
│   └── src/
│       ├── app/              # App Router pages & layouts
│       ├── components/       # Reusable UI components
│       ├── lib/              # API client, utilities
│       ├── store/            # Zustand state management
│       └── types/            # TypeScript type definitions
└── docker-compose.yml        # Full stack orchestration
```

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Charts | Recharts |
| State | Zustand |
| Backend | FastAPI (Python 3.12) |
| ORM | SQLAlchemy 2.x (async) |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Files | MinIO (S3-compatible) |
| Auth | JWT (access + refresh token rotation) |
| Real-time | WebSockets |
| Containers | Docker + Docker Compose |

---

## 🎯 Key Features

### Role-Based Access Control (10 Roles)
- `super_admin` — Full platform access
- `admin` — Company-wide operations
- `country_admin` — Country-scoped access
- `regional_manager` — Region-scoped access
- `operations_manager` — Shipment lifecycle
- `warehouse_manager` — Warehouse operations
- `transport_manager` — Fleet & dispatch
- `finance_manager` — Invoices & billing
- `support_agent` — Exceptions & support
- `customer` — Own shipments & documents only

### Shipment Workflow (17 Stages)
```
ORDER_CREATED → GOODS_REGISTERED → PICKUP_SCHEDULED → PICKED_UP →
ARRIVED_AT_WAREHOUSE → PACKED → CONTAINER_ASSIGNED → GATE_IN →
DISPATCHED → AT_PORT → LOADED_ON_VESSEL → IN_TRANSIT →
ARRIVED_AT_DESTINATION_PORT → CUSTOMS_CLEARANCE → OUT_FOR_DELIVERY →
DELIVERED → CLOSED
```

### Dashboards
- **Admin/Super Admin**: Global KPIs, shipment trends, warehouse utilization, exception monitoring
- **Operations**: Live stage distribution, critical alerts, shipment table
- **Warehouse**: Capacity utilization per warehouse, inbound/outbound tracking
- **Customer**: Personal shipment list, invoice status, quick tracker
- **Regional**: Region-specific metrics, local warehouse status

### Public Tracking
Visit `/track/{SHIPMENT_NUMBER}` — no login required.

---

## 🔌 API Overview

```
POST /api/v1/auth/login
POST /api/v1/auth/refresh
GET  /api/v1/auth/me

GET/POST    /api/v1/shipments
GET/PATCH   /api/v1/shipments/{id}
POST        /api/v1/shipments/{id}/advance-stage
GET         /api/v1/shipments/{id}/events

GET/POST    /api/v1/exceptions
PATCH       /api/v1/exceptions/{id}

GET /api/v1/dashboard/super-admin
GET /api/v1/dashboard/operations
GET /api/v1/dashboard/warehouse
GET /api/v1/dashboard/customer
GET /api/v1/dashboard/regional

GET /api/v1/track/{shipment_number}   (public)

GET/POST /api/v1/countries
GET/POST /api/v1/regions
GET/POST /api/v1/warehouses
GET/POST /api/v1/customers
GET/POST /api/v1/vessels
GET/POST /api/v1/vehicles

WS  /api/v1/ws/updates
```

Full interactive documentation: http://localhost:8000/docs

---

## 🌱 Seed Data

On first startup, the system automatically seeds:
- 4 regions (South Asia, Southeast Asia, Middle East, Europe)
- 8 countries (India, Singapore, UAE, Germany, USA, China, UK, Malaysia)
- 5 warehouses (Mumbai, Delhi, Singapore, Dubai, Hamburg)
- 7 ports (JNPT, Chennai, Singapore, Jebel Ali, Hamburg + air ports)
- 3 vessels
- 4 vehicles
- 5 customers (Tata Steel, Infosys, Asian Paints, Mahindra, Globex)
- 10 shipments at various stages with events
- 5 exception records
- All user accounts per role

---

## 🔧 Local Development (without Docker)

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt

# Set environment variables or create .env
DATABASE_URL=postgresql+asyncpg://zxport:zxport_secret@localhost:5432/zxport

uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔒 Security

- JWT access tokens (60 min) + refresh tokens (7 days) with rotation
- Bcrypt password hashing
- RBAC enforced at service layer (not just route)
- Audit middleware logs all CREATE/UPDATE/DELETE
- CORS configured to allowed origins only
- Input validation via Pydantic schemas
