'use client';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { dashboardApi } from '@/lib/api';
import { Ship, Clock, Building2, AlertTriangle, TrendingUp } from 'lucide-react';

export default function RegionalDashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.regional(user?.region_id)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user?.region_id]);

  return (
    <DashboardLayout title={`Regional: ${data?.region_name || 'Dashboard'}`} subtitle="Region-specific logistics overview">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total Shipments" value={data?.total_shipments ?? '—'} icon={<Ship size={16} />} color="blue" loading={loading} />
        <StatCard label="Active" value={data?.active_shipments ?? '—'} icon={<TrendingUp size={16} />} color="emerald" loading={loading} />
        <StatCard label="Delayed" value={data?.delayed_shipments ?? '—'} icon={<Clock size={16} />} color="amber" loading={loading} />
        <StatCard label="Open Exceptions" value={data?.open_exceptions ?? '—'} icon={<AlertTriangle size={16} />} color="rose" loading={loading} />
        <StatCard label="Efficiency" value={data?.operational_efficiency ? `${data.operational_efficiency}%` : '—'} icon={<TrendingUp size={16} />} color="cyan" loading={loading} />
      </div>

      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Warehouse Status in Region</h3>
        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-surface-800 rounded animate-pulse" />
            ))
          ) : (data?.warehouses || []).length === 0 ? (
            <p className="text-surface-500 text-sm">No warehouses in this region</p>
          ) : (
            (data?.warehouses || []).map((wh: any, i: number) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-surface-800/50 rounded-lg">
                <Building2 size={16} className="text-surface-500" />
                <div className="flex-1">
                  <p className="text-sm text-surface-200">{wh.name}</p>
                  <div className="mt-1 flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${wh.percent}%`, backgroundColor: wh.percent > 80 ? '#ef4444' : '#10b981' }} />
                  </div>
                </div>
                <span className="text-xs text-surface-400">{wh.percent}% used</span>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
