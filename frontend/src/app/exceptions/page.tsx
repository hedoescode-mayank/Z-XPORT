'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { exceptionsApi } from '@/lib/api';
import { ShipmentException } from '@/types';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { AlertTriangle, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

const SEVERITY_STYLE: Record<string, string> = {
  low: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  high: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

const STATUS_STYLE: Record<string, string> = {
  open: 'badge-delayed',
  in_progress: 'badge-on-hold',
  resolved: 'badge-active',
  closed: 'badge-completed',
};

export default function ExceptionsPage() {
  const [exceptions, setExceptions] = useState<ShipmentException[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const pageSize = 15;

  const load = async (p: number = page) => {
    setLoading(true);
    try {
      const data = await exceptionsApi.list({
        page: p,
        page_size: pageSize,
        status: statusFilter || undefined,
        severity: severityFilter || undefined,
      });
      setExceptions(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); setPage(1); }, [statusFilter, severityFilter]);
  useEffect(() => { load(page); }, [page]);

  const pages = Math.ceil(total / pageSize);

  const handleResolve = async (id: number) => {
    try {
      await exceptionsApi.update(id, { status: 'resolved', resolution_notes: 'Resolved via dashboard' });
      await load(page);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <DashboardLayout title="Exception Management" subtitle={`${total} exceptions tracked`}>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="form-input w-40">
          <option value="">All Status</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)} className="form-input w-40">
          <option value="">All Severity</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full data-table min-w-[800px]">
            <thead>
              <tr>
                <th>Exception #</th>
                <th>Category</th>
                <th>Entity</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Description</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j}><div className="h-4 bg-surface-700 rounded animate-pulse w-16" /></td>
                    ))}
                  </tr>
                ))
              ) : exceptions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <AlertTriangle size={32} className="text-surface-600 mx-auto mb-2" />
                    <p className="text-surface-500 text-sm">No exceptions found</p>
                  </td>
                </tr>
              ) : (
                exceptions.map(exc => (
                  <tr key={exc.id}>
                    <td>
                      <span className="font-mono text-xs text-brand-400">{exc.exception_number}</span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-300 capitalize">
                        {exc.category?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-400 capitalize">
                        {exc.entity_type} #{exc.entity_id}
                      </span>
                    </td>
                    <td>
                      <span className={clsx('px-2 py-0.5 rounded border text-xs font-medium capitalize', SEVERITY_STYLE[exc.severity])}>
                        {exc.severity}
                      </span>
                    </td>
                    <td>
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium capitalize', STATUS_STYLE[exc.status])}>
                        {exc.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-400 max-w-xs block truncate" title={exc.description}>
                        {exc.description}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-surface-500">
                        {format(new Date(exc.created_at), 'MMM d, yyyy')}
                      </span>
                    </td>
                    <td>
                      {exc.status === 'open' || exc.status === 'in_progress' ? (
                        <button
                          onClick={() => handleResolve(exc.id)}
                          className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="text-xs text-surface-600">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="px-5 py-3 border-t border-surface-800 flex items-center justify-between">
            <p className="text-xs text-surface-500">Page {page} of {pages}</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 hover:bg-surface-700 rounded disabled:opacity-30"><ChevronLeft size={16} className="text-surface-400" /></button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="p-1.5 hover:bg-surface-700 rounded disabled:opacity-30"><ChevronRight size={16} className="text-surface-400" /></button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
