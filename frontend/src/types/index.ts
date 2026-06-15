// ============================
// Auth & User Types
// ============================
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  country_id?: number;
  region_id?: number;
  warehouse_id?: number;
  customer_id?: number;
  is_active: boolean;
  last_login?: string;
}

export type UserRole =
  | 'super_admin'
  | 'admin'
  | 'country_admin'
  | 'regional_manager'
  | 'operations_manager'
  | 'warehouse_manager'
  | 'transport_manager'
  | 'finance_manager'
  | 'support_agent'
  | 'customer';

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

// ============================
// Shipment Types
// ============================
export type ShipmentStage =
  | 'ORDER_CREATED'
  | 'GOODS_REGISTERED'
  | 'PICKUP_SCHEDULED'
  | 'PICKED_UP'
  | 'ARRIVED_AT_WAREHOUSE'
  | 'PACKED'
  | 'CONTAINER_ASSIGNED'
  | 'GATE_IN'
  | 'DISPATCHED'
  | 'AT_PORT'
  | 'LOADED_ON_VESSEL'
  | 'IN_TRANSIT'
  | 'ARRIVED_AT_DESTINATION_PORT'
  | 'CUSTOMS_CLEARANCE'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CLOSED';

export type ShipmentStatus = 'active' | 'on_hold' | 'delayed' | 'cancelled' | 'completed';
export type ShipmentPriority = 'low' | 'normal' | 'high' | 'critical';
export type TransportMode = 'sea' | 'air' | 'road' | 'rail' | 'multimodal';

export interface Shipment {
  id: number;
  shipment_number: string;
  customer_id: number;
  origin_country_id: number;
  destination_country_id: number;
  origin_location: string;
  destination_location: string;
  mode_of_transport: TransportMode;
  priority: ShipmentPriority;
  current_stage: ShipmentStage;
  status: ShipmentStatus;
  eta?: string;
  delay_reason?: string;
  assigned_manager_id?: number;
  region_id?: number;
  country_id?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  events?: ShipmentEvent[];
}

export interface ShipmentEvent {
  id: number;
  shipment_id: number;
  event_type: string;
  stage?: string;
  location?: string;
  description?: string;
  actor_user_id?: number;
  timestamp: string;
}

// ============================
// Container Types
// ============================
export type ContainerStatus = 'empty' | 'loading' | 'loaded' | 'sealed' | 'in_transit' | 'at_port' | 'customs' | 'delivered' | 'damaged';
export type ContainerType = '20GP' | '40GP' | '40HC' | '20RF' | '40RF' | 'OT' | 'FR';

export interface Container {
  id: number;
  container_number: string;
  seal_number?: string;
  type: ContainerType;
  max_weight_kg: number;
  max_volume_cbm: number;
  current_weight_kg: number;
  current_volume_cbm: number;
  shipment_id?: number;
  vessel_id?: number;
  vehicle_id?: number;
  current_status: ContainerStatus;
  current_location?: string;
  eta?: string;
  created_at: string;
}

// ============================
// Exception Types
// ============================
export type ExceptionSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ExceptionStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type ExceptionCategory =
  | 'delay'
  | 'missing_scan'
  | 'overweight'
  | 'route_deviation'
  | 'customs_hold'
  | 'damaged_goods'
  | 'missing_document'
  | 'inactive_vehicle'
  | 'missed_eta'
  | 'warehouse_overflow'
  | 'other';

export interface ShipmentException {
  id: number;
  exception_number: string;
  entity_type: string;
  entity_id: number;
  shipment_id?: number;
  severity: ExceptionSeverity;
  category: ExceptionCategory;
  description: string;
  assigned_to_user_id?: number;
  status: ExceptionStatus;
  remarks?: string;
  resolution_notes?: string;
  created_at: string;
  resolved_at?: string;
}

// ============================
// Dashboard Types
// ============================
export interface SuperAdminDashboard {
  total_shipments: number;
  active_shipments: number;
  delayed_shipments: number;
  completed_shipments: number;
  active_containers: number;
  total_warehouses: number;
  total_customers: number;
  total_employees: number;
  open_exceptions: number;
  critical_exceptions: number;
  shipments_by_stage: Array<{ stage: string; count: number }>;
  shipments_by_mode: Array<{ mode: string; count: number }>;
  shipments_by_region: Array<{ region: string; count: number }>;
  monthly_shipment_trend: Array<{ month: string; count: number }>;
  exception_trend: Array<{ date: string; count: number }>;
  warehouse_utilization: Array<{ name: string; capacity: number; used: number; percent: number }>;
}

export interface OperationsDashboard {
  live_shipment_count: number;
  pending_pickups: number;
  in_transit_containers: number;
  delayed_shipments: number;
  customs_pending: number;
  open_exceptions: number;
  critical_exceptions: number;
  recent_events: any[];
  shipments_by_stage: Array<{ stage: string; count: number }>;
  daily_movement: any[];
}

export interface WarehouseDashboard {
  total_inbound_today: number;
  total_outbound_today: number;
  current_stock_count: number;
  total_capacity_cbm: number;
  used_capacity_cbm: number;
  utilization_percent: number;
  damaged_goods_count: number;
  pending_scans: number;
  warehouses: Array<{ id: number; name: string; capacity: number; used: number; percent: number }>;
}

export interface CustomerDashboard {
  total_shipments: number;
  active_shipments: number;
  delivered_shipments: number;
  open_invoices: number;
  overdue_invoices: number;
  total_outstanding: number;
  recent_shipments: any[];
  shipments_by_stage: Array<{ stage: string; count: number }>;
}

// ============================
// Master Data Types
// ============================
export interface Country {
  id: number;
  code: string;
  name: string;
  region_id?: number;
}

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  country_id: number;
  capacity_cbm: number;
  current_utilization_cbm: number;
  utilization_percent: number;
  is_active: boolean;
}

export interface Customer {
  id: number;
  customer_number: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone?: string;
  tier: 'standard' | 'silver' | 'gold' | 'platinum';
  is_active: boolean;
}

// ============================
// Pagination
// ============================
export interface PaginatedResponse<T> {
  total: number;
  page: number;
  page_size: number;
  pages: number;
  items: T[];
}

// ============================
// Tracking
// ============================
export interface TrackingTimeline {
  stage: string;
  status: 'completed' | 'active' | 'pending';
  timestamp?: string;
  location?: string;
  description?: string;
}

export interface TrackingResponse {
  shipment_number: string;
  current_stage: string;
  status: string;
  mode_of_transport: string;
  priority: string;
  origin: string;
  destination: string;
  eta?: string;
  delay_reason?: string;
  created_at: string;
  updated_at: string;
  timeline: TrackingTimeline[];
  events: any[];
}
