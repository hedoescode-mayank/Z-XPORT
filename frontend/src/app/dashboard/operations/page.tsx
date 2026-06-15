'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { ZBarChart } from '@/components/charts/Charts';
import { dashboardApi, shipmentsApi } from '@/lib/api';
import { Ship, Truck, AlertTriangle, Clock, Package, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-active', delayed: 'badge-delayed',
  on_hold: 'badge-on-hold', completed: 'badge-completed', cancelled: 'badge-cancelled',
};

const STAGE_LABEL = (s: string) => s.replace(/_/g, ' ');

export default function OperationsDashboard() {
  const [data, setData] = useState<any>(null);
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dashboardApi.operations(),
      shipmentsApi.list({ page_size: 10 }),
    ])
      .then(([dash, shp]) => {
        setData(dash);
        setShipments(shp.items || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Operations Center" subtitle="Live shipment monitoring · Updated in real-time">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard label="Live Shipments" value={data?.live_shipment_count ?? '—'} icon={<Ship size={16} />} color="blue" loading={loading} />
        <StatCard label="Pending Pickups" value={data?.pending_pickups ?? '—'} icon={<Package size={16} />} color="amber" loading={loading} />
        <StatCard label="In Transit" value={data?.in_transit_containers ?? '—'} icon={<Truck size={16} />} color="purple" loading={loading} />
        <StatCard label="Delayed" value={data?.delayed_shipments ?? '—'} icon={<Clock size={16} />} color="rose" loading={loading} />
        <StatCard label="Customs Pending" value={data?.customs_pending ?? '—'} icon={<CheckCircle size={16} />} color="amber" loading={loading} />
        <StatCard label="Open Exceptions" value={data?.open_exceptions ?? '—'} icon={<AlertTriangle size={16} />} color="rose" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Stage chart */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Stage Distribution</h3>
          <p className="text-xs text-surface-500 mb-4">Active shipments by current stage</p>
          <ZBarChart
            data={(data?.shipments_by_stage || []).map((s: any) => ({
              stage: s.stage.replace(/_/g, ' ').slice(0, 12),
              count: s.count,
            }))}
            dataKey="count"
            xKey="stage"
            color="#10b981"
            height={230}
          />
        </div>

        {/* Exception alerts */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Alerts</h3>
          <div className="space-y-3">
            {data?.critical_exceptions > 0 && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle size={14} className="text-rose-400" />
                  <span className="text-xs font-semibold text-rose-400">CRITICAL</span>
                </div>
                <p className="text-xs text-surface-300">{data.critical_exceptions} critical exception{data.critical_exceptions > 1 ? 's' : ''} require immediate action</p>
              </div>
            )}
            {data?.delayed_shipments > 0 && (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Clock size={14} className="text-amber-400" />
                  <span className="text-xs font-semibold text-amber-400">DELAYED</span>
                </div>
                <p className="text-xs text-surface-300">{data.delayed_shipments} shipment{data.delayed_shipments > 1 ? 's' : ''} behind schedule</p>
              </div>
            )}
            {data?.customs_pending > 0 && (
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Package size={14} className="text-blue-400" />
                  <span className="text-xs font-semibold text-blue-400">CUSTOMS</span>
                </div>
                <p className="text-xs text-surface-300">{data.customs_pending} shipment{data.customs_pending > 1 ? 's' : ''} pending customs clearance</p>
              </div>
            )}
            {(!data || (data.critical_exceptions === 0 && data.delayed_shipments === 0 && data.customs_pending === 0)) && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                <p className="text-xs text-emerald-400 font-medium">✓ All systems nominal</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent shipments table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Recent Shipments</h3>
          <a href="/shipments" className="text-xs text-brand-400 hover:text-brand-300">View all →</a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full data-table">
            <thead>
              <tr>
                <th>Shipment #</th>
                <th>Origin → Destination</th>
                <th>Stage</th>
                <th>Mode</th>
                <th>Status</th>
                <th>ETA</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j}><div className="h-4 bg-surface-700 rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : shipments.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-surface-500 py-8">No shipments found</td></tr>
              ) : (
                shipments.map((s) => (
                  <tr key={s.id} className="cursor-pointer" onClick={() => window.location.href = `/shipments/${s.id}`}>
                    <td>
                      <span className="font-mono text-brand-400 text-xs">{s.shipment_number}</span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-300">
                        {s.origin_location?.split(',')[0]} → {s.destination_location?.split(',')[0]}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-400">{STAGE_LABEL(s.current_stage)}</span>
                    </td>
                    <td>
                      <span className="text-xs uppercase text-surface-400">{s.mode_of_transport}</span>
                    </td>
                    <td>
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[s.status] || 'badge-active')}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-400">
                        {s.eta ? format(new Date(s.eta), 'MMM d, yyyy') : '—'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
