'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { trackingApi } from '@/lib/api';
import { TrackingResponse } from '@/types';
import { format } from 'date-fns';
import { CheckCircle, MapPin, Clock, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

const MODE_ICON: Record<string, string> = {
  sea: '🛳️', air: '✈️', road: '🚛', rail: '🚂', multimodal: '🔀',
};

const STATUS_COLORS: Record<string, string> = {
  active: 'text-emerald-400', delayed: 'text-rose-400',
  on_hold: 'text-amber-400', completed: 'text-sky-400', cancelled: 'text-slate-400',
};

export default function TrackPage() {
  const { shipment_number } = useParams() as { shipment_number: string };
  const [data, setData] = useState<TrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    trackingApi.track(shipment_number)
      .then(setData)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [shipment_number]);

  return (
    <div className="min-h-screen bg-surface-950">
      {/* Header */}
      <header className="border-b border-surface-800 bg-surface-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <a href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center text-white font-black text-sm">Z</div>
            <span className="text-sm font-bold text-white">Z-XPORT</span>
          </a>
          <div className="h-4 w-px bg-surface-700" />
          <p className="text-sm text-surface-400">Shipment Tracking</p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {loading && (
          <div className="flex flex-col items-center gap-4 py-20">
            <div className="w-10 h-10 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-surface-400">Fetching shipment status...</p>
          </div>
        )}

        {notFound && !loading && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <AlertTriangle size={48} className="text-rose-400" />
            <h2 className="text-xl font-semibold text-white">Shipment Not Found</h2>
            <p className="text-surface-400">No shipment found with number <span className="font-mono text-brand-400">{shipment_number}</span></p>
            <a href="/" className="btn-primary mt-2">Go Back</a>
          </div>
        )}

        {data && !loading && (
          <div className="animate-fade-in">
            {/* Shipment overview */}
            <div className="glass-card p-6 mb-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-surface-500 mb-1 uppercase tracking-wider">Shipment Number</p>
                  <h1 className="text-2xl font-bold font-mono text-white">{data.shipment_number}</h1>
                </div>
                <div className="text-right">
                  <span className={clsx('text-lg font-semibold capitalize', STATUS_COLORS[data.status] || 'text-white')}>
                    {data.status.replace('_', ' ')}
                  </span>
                  {data.delay_reason && (
                    <p className="text-xs text-rose-400 mt-0.5">⚠ {data.delay_reason}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-surface-500 mb-1">From</p>
                  <p className="text-sm font-medium text-surface-200">{data.origin}</p>
                </div>
                <div>
                  <p className="text-xs text-surface-500 mb-1">To</p>
                  <p className="text-sm font-medium text-surface-200">{data.destination}</p>
                </div>
                <div>
                  <p className="text-xs text-surface-500 mb-1">Transport Mode</p>
                  <div className="flex items-center gap-1.5">
                    <span>{MODE_ICON[data.mode_of_transport] || '📦'}</span>
                    <span className="text-sm font-medium text-surface-200 capitalize">{data.mode_of_transport}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-surface-500 mb-1">Estimated Arrival</p>
                  <div className="flex items-center gap-1.5">
                    <Clock size={13} className="text-brand-400" />
                    <span className="text-sm font-medium text-surface-200">
                      {data.eta ? format(new Date(data.eta), 'MMM d, yyyy') : 'TBD'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-6">
                <div className="flex justify-between text-xs text-surface-500 mb-2">
                  <span>Order Created</span>
                  <span>{Math.round((data.timeline.filter(t => t.status === 'completed').length / data.timeline.length) * 100)}% Complete</span>
                  <span>Delivered</span>
                </div>
                <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-1000"
                    style={{ width: `${(data.timeline.filter(t => t.status === 'completed').length / data.timeline.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="glass-card p-6">
              <h2 className="text-sm font-semibold text-white mb-6">Detailed Timeline</h2>
              <div className="space-y-0">
                {data.timeline.map((item, idx) => (
                  <div key={item.stage} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={clsx('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0', {
                        'bg-emerald-500': item.status === 'completed',
                        'bg-brand-500 ring-4 ring-brand-500/20': item.status === 'active',
                        'bg-surface-800 border border-surface-700': item.status === 'pending',
                      })}>
                        {item.status === 'completed' ? (
                          <CheckCircle size={14} className="text-white" />
                        ) : item.status === 'active' ? (
                          <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
                        ) : (
                          <div className="w-2 h-2 bg-surface-600 rounded-full" />
                        )}
                      </div>
                      {idx < data.timeline.length - 1 && (
                        <div className={clsx('w-0.5 flex-1 mt-1', item.status === 'completed' ? 'bg-emerald-500/30' : 'bg-surface-800')}
                          style={{ minHeight: '28px' }} />
                      )}
                    </div>

                    <div className={clsx('pb-5 flex-1 pt-0.5', item.status === 'pending' && 'opacity-40')}>
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div>
                          <p className={clsx('text-sm font-medium', {
                            'text-white': item.status === 'active',
                            'text-surface-200': item.status === 'completed',
                            'text-surface-500': item.status === 'pending',
                          })}>
                            {item.stage.replace(/_/g, ' ')}
                          </p>
                          {item.location && (
                            <div className="flex items-center gap-1 mt-0.5">
                              <MapPin size={11} className="text-surface-500" />
                              <span className="text-xs text-surface-500">{item.location}</span>
                            </div>
                          )}
                          {item.description && (
                            <p className="text-xs text-surface-500 mt-0.5">{item.description}</p>
                          )}
                        </div>
                        {item.timestamp && (
                          <span className="text-xs text-surface-500">
                            {format(new Date(item.timestamp), 'MMM d, yyyy · HH:mm')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-center text-xs text-surface-600 mt-6">
              Last updated {format(new Date(data.updated_at), 'MMM d, yyyy · HH:mm')} · Powered by Z-XPORT
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
