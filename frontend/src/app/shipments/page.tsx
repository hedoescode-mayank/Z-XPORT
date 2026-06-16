'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { shipmentsApi } from '@/lib/api';
import { Shipment } from '@/types';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { Search, Filter, Plus, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-active', delayed: 'badge-delayed',
  on_hold: 'badge-on-hold', completed: 'badge-completed', cancelled: 'badge-cancelled',
};

const PRIORITY_BADGE: Record<string, string> = {
  low: 'priority-low', normal: 'priority-normal',
  high: 'priority-high', critical: 'priority-critical',
};

const MODE_ICONS: Record<string, string> = {
  sea: '🛳️', air: '✈️', road: '🚛', rail: '🚂', multimodal: '🔀',
};

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const pageSize = 15;

  const load = async (p: number = page) => {
    setLoading(true);
    try {
      const data = await shipmentsApi.list({ page: p, page_size: pageSize, status: statusFilter || undefined });
      setShipments(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); setPage(1); }, [statusFilter]);
  useEffect(() => { load(page); }, [page]);

  const pages = Math.ceil(total / pageSize);
  const filtered = search
    ? shipments.filter(s =>
        s.shipment_number?.toLowerCase().includes(search.toLowerCase()) ||
        s.origin_location?.toLowerCase().includes(search.toLowerCase()) ||
        s.destination_location?.toLowerCase().includes(search.toLowerCase())
      )
    : shipments;

  return (
    <DashboardLayout title="Shipments" subtitle={`${total.toLocaleString()} total shipments`}>
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search shipment number, origin, destination..."
            className="form-input pl-9 w-full"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="form-input w-40"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="delayed">Delayed</option>
          <option value="on_hold">On Hold</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="btn-secondary flex items-center gap-2">
          <Filter size={14} />
          More Filters
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full data-table min-w-[900px]">
            <thead>
              <tr>
                <th>Shipment #</th>
                <th>Route</th>
                <th>Mode</th>
                <th>Stage</th>
                <th>Priority</th>
                <th>Status</th>
                <th>ETA</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j}><div className="h-4 bg-surface-700 rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-surface-500">
                    No shipments found
                  </td>
                </tr>
              ) : (
                filtered.map(s => (
                  <tr
                    key={s.id}
                    className="cursor-pointer hover:bg-surface-800/50"
                    onClick={() => window.location.href = `/shipments/${s.id}`}
                  >
                    <td>
                      <span className="font-mono text-xs text-brand-400 font-semibold">
                        {s.shipment_number}
                      </span>
                    </td>
                    <td>
                      <div className="text-xs">
                        <span className="text-surface-200">{s.origin_location?.split(',')[0]}</span>
                        <span className="text-surface-600 mx-1">→</span>
                        <span className="text-surface-200">{s.destination_location?.split(',')[0]}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-base">{MODE_ICONS[s.mode_of_transport] || '📦'}</span>
                      <span className="text-xs text-surface-400 ml-1.5 uppercase">{s.mode_of_transport}</span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-400">
                        {s.current_stage?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={clsx('px-2 py-0.5 rounded text-xs font-medium', PRIORITY_BADGE[s.priority] || 'priority-normal')}>
                        {s.priority}
                      </span>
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
                    <td>
                      <span className="text-xs text-surface-500">
                        {format(new Date(s.created_at), 'MMM d, yyyy')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="px-5 py-3 border-t border-surface-800 flex items-center justify-between">
            <p className="text-xs text-surface-500">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total.toLocaleString()}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 hover:bg-surface-700 rounded disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={16} className="text-surface-400" />
              </button>
              <span className="text-xs text-surface-400 px-2">
                {page} / {pages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="p-1.5 hover:bg-surface-700 rounded disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={16} className="text-surface-400" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
