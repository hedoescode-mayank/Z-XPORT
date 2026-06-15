'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import { ProgressBar } from '@/components/charts/Charts';
import { dashboardApi } from '@/lib/api';
import { Building2, TrendingUp, TrendingDown, Package, AlertTriangle } from 'lucide-react';

export default function WarehouseDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.warehouse()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Warehouse Control" subtitle="Inventory, capacity and movement management">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Capacity" value={loading ? '—' : `${((data?.total_capacity_cbm ?? 0) / 1000).toFixed(0)}K CBM`} icon={<Building2 size={16} />} color="blue" loading={loading} />
        <StatCard label="Used Capacity" value={loading ? '—' : `${((data?.used_capacity_cbm ?? 0) / 1000).toFixed(0)}K CBM`} icon={<Package size={16} />} color="amber" loading={loading} />
        <StatCard label="Utilization" value={loading ? '—' : `${data?.utilization_percent ?? 0}%`} icon={<TrendingUp size={16} />} color={data?.utilization_percent > 80 ? 'rose' : 'emerald'} loading={loading} />
        <StatCard label="Damaged Goods" value={loading ? '—' : (data?.damaged_goods_count ?? 0)} icon={<AlertTriangle size={16} />} color="rose" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Warehouse utilization list */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Warehouse Utilization</h3>
          <div className="space-y-5">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 bg-surface-700 rounded animate-pulse w-32" />
                  <div className="h-2 bg-surface-800 rounded animate-pulse" />
                </div>
              ))
            ) : (
              (data?.warehouses || []).map((wh: any) => (
                <div key={wh.id}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-sm text-surface-200">{wh.name}</span>
                    <span className={`text-xs font-medium ${wh.percent > 80 ? 'text-rose-400' : wh.percent > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {wh.percent}%
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-surface-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${wh.percent}%`,
                          backgroundColor: wh.percent > 80 ? '#ef4444' : wh.percent > 60 ? '#f59e0b' : '#10b981'
                        }}
                      />
                    </div>
                    <span className="text-xs text-surface-500 w-28 text-right">
                      {(wh.used / 1000).toFixed(0)}K / {(wh.capacity / 1000).toFixed(0)}K CBM
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity summary */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Today's Activity</h3>
          <div className="space-y-3">
            {[
              { label: 'Inbound Goods', value: data?.total_inbound_today ?? 0, icon: TrendingDown, color: 'text-emerald-400 bg-emerald-500/10' },
              { label: 'Outbound Goods', value: data?.total_outbound_today ?? 0, icon: TrendingUp, color: 'text-blue-400 bg-blue-500/10' },
              { label: 'Current Stock', value: data?.current_stock_count ?? 0, icon: Package, color: 'text-purple-400 bg-purple-500/10' },
              { label: 'Pending Scans', value: data?.pending_scans ?? 0, icon: AlertTriangle, color: 'text-amber-400 bg-amber-500/10' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-surface-800/50 rounded-lg">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                  <item.icon size={16} />
                </div>
                <span className="flex-1 text-sm text-surface-300">{item.label}</span>
                <span className="text-lg font-bold text-white">{loading ? '—' : item.value}</span>
              </div>
            ))}
          </div>

          {/* Capacity warning */}
          {!loading && data?.utilization_percent > 80 && (
            <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-rose-400" />
                <span className="text-xs font-semibold text-rose-400">CAPACITY WARNING</span>
              </div>
              <p className="text-xs text-surface-400 mt-1">
                Overall utilization at {data.utilization_percent}%. Consider redistributing stock.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
