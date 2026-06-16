'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { shipmentsApi } from '@/lib/api';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { CheckCircle, Circle, Clock, MapPin, ChevronRight, ArrowRight } from 'lucide-react';

const ALL_STAGES = [
  'ORDER_CREATED', 'GOODS_REGISTERED', 'PICKUP_SCHEDULED', 'PICKED_UP',
  'ARRIVED_AT_WAREHOUSE', 'PACKED', 'CONTAINER_ASSIGNED', 'GATE_IN',
  'DISPATCHED', 'AT_PORT', 'LOADED_ON_VESSEL', 'IN_TRANSIT',
  'ARRIVED_AT_DESTINATION_PORT', 'CUSTOMS_CLEARANCE', 'OUT_FOR_DELIVERY',
  'DELIVERED', 'CLOSED',
];

const STATUS_BADGE: Record<string, string> = {
  active: 'badge-active', delayed: 'badge-delayed',
  on_hold: 'badge-on-hold', completed: 'badge-completed', cancelled: 'badge-cancelled',
};

const MODE_ICON: Record<string, string> = {
  sea: '🛳️', air: '✈️', road: '🚛', rail: '🚂', multimodal: '🔀',
};

const PRIORITY_COLOR: Record<string, string> = {
  low: 'text-slate-400', normal: 'text-blue-400', high: 'text-amber-400', critical: 'text-rose-400'
};

export default function ShipmentDetailPage() {
  const { id } = useParams() as { id: string };
  const [shipment, setShipment] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);

  const load = async () => {
    try {
      const data = await shipmentsApi.get(parseInt(id));
      setShipment(data);
      setEvents(data.events || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleAdvance = async () => {
    if (!confirm('Advance this shipment to the next stage?')) return;
    setAdvancing(true);
    try {
      await shipmentsApi.advanceStage(parseInt(id), { description: 'Stage advanced via dashboard' });
      await load();
    } catch (e: any) {
      alert(e?.response?.data?.detail || 'Failed to advance stage');
    } finally {
      setAdvancing(false);
    }
  };

  const currentStageIdx = shipment ? ALL_STAGES.indexOf(shipment.current_stage) : -1;
  const eventMap: Record<string, any> = {};
  events.forEach(e => { if (e.stage) eventMap[e.stage] = e; });

  if (loading) {
    return (
      <DashboardLayout title="Shipment Detail" subtitle="Loading...">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="glass-card p-5 h-48 animate-pulse bg-surface-800" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  if (!shipment) {
    return (
      <DashboardLayout title="Not Found" subtitle="Shipment not found">
        <div className="text-center py-20 text-surface-500">Shipment #{id} not found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Shipment ${shipment.shipment_number}`}
      subtitle={`${shipment.origin_location} → ${shipment.destination_location}`}
    >
      {/* Header cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="glass-card p-4">
          <p className="text-xs text-surface-500 mb-1">Status</p>
          <span className={clsx('px-2 py-0.5 rounded-full text-xs font-medium', STATUS_BADGE[shipment.status])}>
            {shipment.status}
          </span>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-surface-500 mb-1">Mode</p>
          <div className="flex items-center gap-1.5">
            <span>{MODE_ICON[shipment.mode_of_transport]}</span>
            <span className="text-sm font-medium text-white capitalize">{shipment.mode_of_transport}</span>
          </div>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-surface-500 mb-1">ETA</p>
          <p className="text-sm font-medium text-white">
            {shipment.eta ? format(new Date(shipment.eta), 'MMM d, yyyy') : '—'}
          </p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs text-surface-500 mb-1">Priority</p>
          <span className={clsx('text-sm font-medium capitalize',
            PRIORITY_COLOR[shipment.priority as string] || 'text-slate-400'
          )}>
            {shipment.priority}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Stage timeline */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-white">Shipment Timeline</h3>
            {currentStageIdx < ALL_STAGES.length - 1 && (
              <button
                onClick={handleAdvance}
                disabled={advancing}
                className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
              >
                {advancing ? (
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ChevronRight size={13} />
                )}
                Advance Stage
              </button>
            )}
          </div>

          <div className="space-y-0">
            {ALL_STAGES.map((stage, idx) => {
              const isCompleted = idx < currentStageIdx;
              const isActive = idx === currentStageIdx;
              const isPending = idx > currentStageIdx;
              const event = eventMap[stage];

              return (
                <div key={stage} className="flex gap-3">
                  {/* Connector line */}
                  <div className="flex flex-col items-center">
                    <div className={clsx('w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10', {
                      'bg-emerald-500': isCompleted,
                      'bg-brand-500 ring-4 ring-brand-500/20': isActive,
                      'bg-surface-800 border border-surface-700': isPending,
                    })}>
                      {isCompleted ? (
                        <CheckCircle size={14} className="text-white" />
                      ) : isActive ? (
                        <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse" />
                      ) : (
                        <div className="w-2 h-2 bg-surface-600 rounded-full" />
                      )}
                    </div>
                    {idx < ALL_STAGES.length - 1 && (
                      <div className={clsx('w-0.5 flex-1 mt-0.5', isCompleted ? 'bg-emerald-500/40' : 'bg-surface-800')} style={{ minHeight: '20px' }} />
                    )}
                  </div>

                  {/* Content */}
                  <div className={clsx('pb-4 flex-1 pt-0.5', isPending && 'opacity-40')}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className={clsx('text-sm font-medium', isActive ? 'text-white' : isCompleted ? 'text-surface-200' : 'text-surface-500')}>
                          {stage.replace(/_/g, ' ')}
                        </p>
                        {event && (
                          <div className="mt-1 space-y-0.5">
                            {event.location && (
                              <div className="flex items-center gap-1">
                                <MapPin size={10} className="text-surface-500" />
                                <span className="text-xs text-surface-500">{event.location}</span>
                              </div>
                            )}
                            {event.description && (
                              <p className="text-xs text-surface-500">{event.description}</p>
                            )}
                          </div>
                        )}
                      </div>
                      {event?.timestamp && (
                        <span className="text-xs text-surface-500 ml-3 flex-shrink-0">
                          {format(new Date(event.timestamp), 'MMM d, HH:mm')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          {/* Route info */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Route Details</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-surface-500 mb-0.5">Origin</p>
                <p className="text-sm text-surface-200">{shipment.origin_location}</p>
              </div>
              <div className="flex justify-center">
                <ArrowRight size={16} className="text-surface-600" />
              </div>
              <div>
                <p className="text-xs text-surface-500 mb-0.5">Destination</p>
                <p className="text-sm text-surface-200">{shipment.destination_location}</p>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Current Stage', value: shipment.current_stage?.replace(/_/g, ' ') },
                { label: 'Created', value: format(new Date(shipment.created_at), 'MMM d, yyyy') },
                { label: 'Last Updated', value: format(new Date(shipment.updated_at), 'MMM d, HH:mm') },
                { label: 'Events', value: events.length },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-xs text-surface-500">{label}</span>
                  <span className="text-xs text-surface-200 font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {shipment.delay_reason && (
            <div className="glass-card p-4 border border-amber-500/20 bg-amber-500/5">
              <p className="text-xs font-semibold text-amber-400 mb-1">⚠ Delay Reason</p>
              <p className="text-xs text-surface-300">{shipment.delay_reason}</p>
            </div>
          )}

          {/* Public tracking link */}
          <div className="glass-card p-4 border border-brand-500/20">
            <p className="text-xs text-surface-500 mb-2">Share tracking link</p>
            <a
              href={`/track/${shipment.shipment_number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-brand-400 hover:text-brand-300 break-all"
            >
              /track/{shipment.shipment_number}
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
