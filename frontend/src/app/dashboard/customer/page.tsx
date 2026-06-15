'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { ZDonutChart } from '@/components/charts/Charts';
import { dashboardApi } from '@/lib/api';
import { Ship, CheckCircle, Clock, FileText, DollarSign, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-active', delayed: 'badge-delayed',
  on_hold: 'badge-on-hold', completed: 'badge-completed', cancelled: 'badge-cancelled',
};

const STAGE_COLOR: Record<string, string> = {
  DELIVERED: 'text-emerald-400', CLOSED: 'text-slate-400',
  IN_TRANSIT: 'text-blue-400', CUSTOMS_CLEARANCE: 'text-amber-400',
  OUT_FOR_DELIVERY: 'text-purple-400',
};

export default function CustomerDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.customer()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stageDonut = (data?.shipments_by_stage || []).map((s: any) => ({
    name: s.stage.replace(/_/g, ' '),
    value: s.count,
  }));

  return (
    <DashboardLayout title="My Shipments" subtitle="Track your orders, documents and invoices">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard label="Total Orders" value={data?.total_shipments ?? '—'} icon={<Ship size={16} />} color="blue" loading={loading} />
        <StatCard label="In Progress" value={data?.active_shipments ?? '—'} icon={<Clock size={16} />} color="amber" loading={loading} />
        <StatCard label="Delivered" value={data?.delivered_shipments ?? '—'} icon={<CheckCircle size={16} />} color="emerald" loading={loading} />
        <StatCard label="Open Invoices" value={data?.open_invoices ?? '—'} icon={<FileText size={16} />} color="purple" loading={loading} />
        <StatCard label="Overdue" value={data?.overdue_invoices ?? '—'} icon={<AlertTriangle size={16} />} color="rose" loading={loading} />
        <StatCard label="Outstanding" value={data?.total_outstanding ? `$${(data.total_outstanding / 1000).toFixed(0)}K` : '—'} icon={<DollarSign size={16} />} color="cyan" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Recent shipments */}
        <div className="lg:col-span-2 glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-surface-800 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">My Recent Shipments</h3>
            <a href="/shipments" className="text-xs text-brand-400 hover:text-brand-300">View all →</a>
          </div>
          <div className="divide-y divide-surface-800">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-4 animate-pulse flex gap-3">
                  <div className="h-4 bg-surface-700 rounded w-24" />
                  <div className="h-4 bg-surface-700 rounded flex-1" />
                </div>
              ))
            ) : (data?.recent_shipments || []).length === 0 ? (
              <div className="px-5 py-8 text-center text-surface-500 text-sm">No shipments yet</div>
            ) : (
              (data?.recent_shipments || []).map((s: any) => (
                <div
                  key={s.id}
                  className="px-5 py-4 hover:bg-surface-800/50 cursor-pointer transition-colors"
                  onClick={() => window.location.href = `/shipments/${s.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-xs text-brand-400">{s.shipment_number}</span>
                      <p className="text-sm text-surface-200 mt-0.5">
                        {s.origin} → {s.destination}
                      </p>
                      <p className={clsx('text-xs mt-1', STAGE_COLOR[s.current_stage] || 'text-surface-400')}>
                        {s.current_stage?.replace(/_/g, ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[s.status])}>
                        {s.status}
                      </span>
                      {s.eta && (
                        <p className="text-xs text-surface-500 mt-1">
                          ETA {format(new Date(s.eta), 'MMM d')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stage breakdown donut */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Status Breakdown</h3>
          {loading ? (
            <div className="h-48 bg-surface-800 rounded animate-pulse" />
          ) : (
            <ZDonutChart
              data={stageDonut.length ? stageDonut : [
                { name: 'Active', value: data?.active_shipments || 1 },
                { name: 'Delivered', value: data?.delivered_shipments || 1 },
              ]}
              height={220}
              innerRadius={60}
            />
          )}
        </div>
      </div>

      {/* Quick track */}
      <div className="glass-card p-5 border border-brand-500/20">
        <h3 className="text-sm font-semibold text-white mb-3">Quick Shipment Tracker</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.target as HTMLFormElement;
            const num = (form.elements.namedItem('shipment_number') as HTMLInputElement).value;
            if (num) window.location.href = `/track/${num.trim().toUpperCase()}`;
          }}
          className="flex gap-3"
        >
          <input
            name="shipment_number"
            placeholder="Enter shipment number (e.g. SHP10000001)"
            className="form-input flex-1"
          />
          <button type="submit" className="btn-primary px-5">Track</button>
        </form>
      </div>
    </DashboardLayout>
  );
}
