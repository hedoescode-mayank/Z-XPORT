'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { ZAreaChart, ZBarChart, ZDonutChart, ProgressBar } from '@/components/charts/Charts';
import { dashboardApi } from '@/lib/api';
import { SuperAdminDashboard } from '@/types';
import {
  Ship, Package, AlertTriangle, Building2, Users, Container,
  Clock, CheckCircle, TrendingUp, Globe
} from 'lucide-react';

const STAGE_COLORS: Record<string, string> = {
  ORDER_CREATED: '#6366f1', GOODS_REGISTERED: '#8b5cf6', PICKUP_SCHEDULED: '#a78bfa',
  PICKED_UP: '#3b82f6', ARRIVED_AT_WAREHOUSE: '#06b6d4', PACKED: '#10b981',
  CONTAINER_ASSIGNED: '#14b8a6', GATE_IN: '#f59e0b', DISPATCHED: '#f97316',
  AT_PORT: '#ef4444', LOADED_ON_VESSEL: '#ec4899', IN_TRANSIT: '#8b5cf6',
  ARRIVED_AT_DESTINATION_PORT: '#06b6d4', CUSTOMS_CLEARANCE: '#f59e0b',
  OUT_FOR_DELIVERY: '#10b981', DELIVERED: '#22c55e', CLOSED: '#64748b',
};

export default function AdminDashboard() {
  const [data, setData] = useState<SuperAdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.superAdmin()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stageDonutData = (data?.shipments_by_stage || []).map((s: { stage: string; count: number }) => ({
    name: s.stage.replace(/_/g, ' '),
    value: s.count,
  }));

  const modeDonutData = (data?.shipments_by_mode || []).map((s: { mode: string; count: number }) => ({
    name: s.mode.toUpperCase(),
    value: s.count,
  }));

  return (
    <DashboardLayout title="Control Tower" subtitle="Global operations overview · Real-time">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
        <StatCard
          label="Total Shipments"
          value={loading ? '—' : (data?.total_shipments ?? 0).toLocaleString()}
          icon={<Ship size={16} />}
          color="blue"
          loading={loading}
        />
        <StatCard
          label="Active"
          value={loading ? '—' : (data?.active_shipments ?? 0).toLocaleString()}
          icon={<TrendingUp size={16} />}
          color="emerald"
          loading={loading}
        />
        <StatCard
          label="Delayed"
          value={loading ? '—' : (data?.delayed_shipments ?? 0).toLocaleString()}
          icon={<Clock size={16} />}
          color="amber"
          loading={loading}
        />
        <StatCard
          label="Completed"
          value={loading ? '—' : (data?.completed_shipments ?? 0).toLocaleString()}
          icon={<CheckCircle size={16} />}
          color="cyan"
          loading={loading}
        />
        <StatCard
          label="Open Exceptions"
          value={loading ? '—' : (data?.open_exceptions ?? 0).toLocaleString()}
          subValue={data?.critical_exceptions ? `${data.critical_exceptions} critical` : undefined}
          icon={<AlertTriangle size={16} />}
          color="rose"
          loading={loading}
        />
      </div>

      {/* Second KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Containers" value={loading ? '—' : (data?.active_containers ?? 0)} icon={<Container size={16} />} color="purple" loading={loading} />
        <StatCard label="Warehouses" value={loading ? '—' : (data?.total_warehouses ?? 0)} icon={<Building2 size={16} />} color="cyan" loading={loading} />
        <StatCard label="Customers" value={loading ? '—' : (data?.total_customers ?? 0)} icon={<Users size={16} />} color="emerald" loading={loading} />
        <StatCard label="Employees" value={loading ? '—' : (data?.total_employees ?? 0)} icon={<Globe size={16} />} color="blue" loading={loading} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Monthly trend */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Shipment Volume Trend</h3>
          <p className="text-xs text-surface-500 mb-4">Last 6 months</p>
          <ZAreaChart
            data={data?.monthly_shipment_trend || []}
            dataKey="count"
            xKey="month"
            color="#3b82f6"
            height={200}
          />
        </div>

        {/* By mode */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Transport Mode</h3>
          <p className="text-xs text-surface-500 mb-4">Current active shipments</p>
          <ZDonutChart
            data={modeDonutData.length ? modeDonutData : [
              { name: 'Sea', value: 65 }, { name: 'Air', value: 20 },
              { name: 'Road', value: 10 }, { name: 'Rail', value: 5 },
            ]}
            height={220}
          />
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Stage distribution */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Shipments by Stage</h3>
          <p className="text-xs text-surface-500 mb-4">All active shipments breakdown</p>
          <ZBarChart
            data={(data?.shipments_by_stage || []).map((s: { stage: string; count: number }) => ({
              stage: s.stage.replace(/_/g, ' ').slice(0, 15),
              count: s.count,
            }))}
            dataKey="count"
            xKey="stage"
            color="#8b5cf6"
            height={220}
          />
        </div>

        {/* Warehouse utilization */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Warehouse Utilization</h3>
          <p className="text-xs text-surface-500 mb-4">Live capacity across all sites</p>
          <div className="space-y-4 mt-2">
            {(data?.warehouse_utilization || [
              { name: 'Mumbai WH', percent: 64 },
              { name: 'Singapore Hub', percent: 81 },
              { name: 'Dubai Logistics', percent: 70 },
              { name: 'Hamburg WH', percent: 70 },
            ]).map((wh: { name: string; percent: number }, i: number) => (
              <ProgressBar
                key={i}
                label={wh.name}
                value={wh.percent}
                color={wh.percent > 80 ? '#ef4444' : wh.percent > 60 ? '#f59e0b' : '#10b981'}
                showPercent
              />
            ))}
          </div>
        </div>
      </div>

      {/* Exception summary */}
      {data && data.open_exceptions > 0 && (
        <div className="glass-card border border-rose-500/20 bg-rose-500/5 p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-rose-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle size={20} className="text-rose-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">
              {data.open_exceptions} open exceptions require attention
            </p>
            <p className="text-xs text-surface-400">
              {data.critical_exceptions} are critical severity — immediate action required
            </p>
          </div>
          <a href="/exceptions" className="btn-danger text-xs px-3 py-1.5">
            Review Exceptions
          </a>
        </div>
      )}
    </DashboardLayout>
  );
}
