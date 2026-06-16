'use client';
import { useState, useEffect, useRef } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  Truck, Ship, Plane, MapPin, Phone, Home, User, Package, 
  Play, Pause, ArrowRight, RefreshCw, AlertTriangle, CheckCircle2, 
  Activity, ShieldAlert, Cpu
} from 'lucide-react';
import { clsx } from 'clsx';

// Type definitions for simulation
interface SimulationDetails {
  contactName: string;
  mobileNumber: string;
  deliveryAddress: string;
  originHub: string;
  destinationHub: string;
  transportMode: 'sea' | 'air' | 'road';
  cargoDescription: string;
}

interface LogEntry {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

const STAGES = [
  { id: 0, label: 'Order Placed', desc: 'Order details registered and payment authorized' },
  { id: 1, label: 'Warehouse Ingestion', desc: 'Cargo received, weighed, and barcoded' },
  { id: 2, label: 'Packed & Labeled', desc: 'Items consolidated into container' },
  { id: 3, label: 'Ground Dispatch', desc: 'Dispatched via truck to terminal hub' },
  { id: 4, label: 'Port Load & Gate-In', desc: 'Loaded onto carrier vehicle' },
  { id: 5, label: 'Main Transit', desc: 'Moving from origin region to destination' },
  { id: 6, label: 'Customs Clearance', desc: 'Inspected and cleared by import authorities' },
  { id: 7, label: 'Out for Final Delivery', desc: 'Last mile dispatch to destination address' },
  { id: 8, label: 'Delivered', desc: 'Delivered successfully and signed' }
];

const HUB_COORDINATES: Record<string, string> = {
  'WH-MUM': 'Mumbai, India',
  'WH-DEL': 'Delhi, India',
  'WH-SGP': 'Singapore Hub',
  'WH-DXB': 'Dubai Logistics Park',
  'WH-HAM': 'Hamburg, Germany'
};

export default function SimulatePage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStageId, setCurrentStageId] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [exceptionInjected, setExceptionInjected] = useState<string | null>(null);
  
  // Form details
  const [form, setForm] = useState<SimulationDetails>({
    contactName: 'Mayank Kumar',
    mobileNumber: '+91 98765 43210',
    deliveryAddress: 'Kaiserstrasse 12, 20457 Hamburg, Germany',
    originHub: 'WH-MUM',
    destinationHub: 'WH-HAM',
    transportMode: 'sea',
    cargoDescription: 'Industrial Machinery Spares - 14.2 Tonnes'
  });

  // Simulator stats
  const [stats, setStats] = useState({
    distanceTraveled: 0,
    speed: 0,
    etaHours: 0,
    warehouseSpace: 85, // %
    fuelConsumed: 0
  });

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to add log entries
  const addLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp: time, message, type }]);
  };

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Handle placing order
  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderPlaced(true);
    setCurrentStageId(0);
    setExceptionInjected(null);
    setLogs([]);
    
    // Initial logs
    addLog(`📥 Simulated Order placed by ${form.contactName} (${form.mobileNumber})`, 'success');
    addLog(`📍 Delivery address registered: ${form.deliveryAddress}`, 'info');
    addLog(`📦 Cargo: "${form.cargoDescription}" via ${form.transportMode.toUpperCase()}`, 'info');
    addLog(`🏢 Routing from ${form.originHub} (${HUB_COORDINATES[form.originHub]}) to ${form.destinationHub} (${HUB_COORDINATES[form.destinationHub]})`, 'info');
    
    // Set simulator start stats
    setStats({
      distanceTraveled: 0,
      speed: 0,
      etaHours: form.transportMode === 'air' ? 12 : form.transportMode === 'sea' ? 360 : 72,
      warehouseSpace: Math.floor(Math.random() * 15) + 75,
      fuelConsumed: 0
    });
  };

  // Handle simulator stepping/playing
  const advanceStage = () => {
    setCurrentStageId(prev => {
      const next = prev + 1;
      if (next >= STAGES.length) {
        setIsPlaying(false);
        addLog(`✅ Shipment successfully delivered to ${form.deliveryAddress}!`, 'success');
        addLog(`🏁 Simulation Complete.`, 'success');
        return prev;
      }
      
      const nextStage = STAGES[next];
      addLog(`👉 Transitioned to stage: ${nextStage.label}`, 'info');
      
      // Inject logs based on stage
      switch(next) {
        case 1:
          addLog(`🏢 Cargo arrived at ${form.originHub}. Verification in progress...`, 'info');
          addLog(`⚖️ Weight verified. Dimensions scanned successfully.`, 'success');
          setStats(s => ({ ...s, warehouseSpace: s.warehouseSpace + 1 }));
          break;
        case 2:
          addLog(`📦 Sorting completed. Items packed into high-security container ZCSU-88902.`, 'success');
          addLog(`🏷️ RFID barcode tag printed and active.`, 'info');
          break;
        case 3:
          addLog(`🚛 Assigned to transport fleet. Vehicle plate: MH01-AB-1234.`, 'info');
          addLog(`👨 Driver Ravi Kumar dispatched from warehouse gate.`, 'success');
          setStats(s => ({ ...s, speed: 45, distanceTraveled: 5 }));
          break;
        case 4:
          addLog(`⚓ Container gated in at Terminal Hub.`, 'info');
          addLog(`🏗️ Loaded onto shipping carrier. Manifest confirmed.`, 'success');
          setStats(s => ({ ...s, speed: form.transportMode === 'air' ? 850 : form.transportMode === 'sea' ? 22 : 65 }));
          break;
        case 5:
          addLog(`🌐 Carrier has departed. Main transit in progress across international territory.`, 'info');
          break;
        case 6:
          addLog(`🇩🇪 Arrived at destination terminal. Awaiting import clearance.`, 'info');
          addLog(`📄 Customs inspection: documents verified. Duty payment processed.`, 'success');
          setStats(s => ({ ...s, speed: 0 }));
          break;
        case 7:
          addLog(`🚚 Cargo loaded onto local delivery vehicle. Out for final delivery.`, 'info');
          setStats(s => ({ ...s, speed: 35 }));
          break;
      }

      return next;
    });
  };

  // Auto-play interval
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        // Increment distance during transit
        setStats(s => {
          if (currentStageId === 5) {
            const delta = form.transportMode === 'air' ? 150 : form.transportMode === 'sea' ? 4 : 8;
            const remainingEta = Math.max(0, s.etaHours - (form.transportMode === 'air' ? 1 : 12));
            return {
              ...s,
              distanceTraveled: s.distanceTraveled + delta,
              fuelConsumed: s.fuelConsumed + Math.floor(delta * 1.8),
              etaHours: remainingEta
            };
          }
          return s;
        });

        // 10% chance to random delay if not already delayed
        if (currentStageId === 5 && !exceptionInjected && Math.random() < 0.15) {
          triggerException('Storm Warning: Rough weather forcing route deviation');
        } else {
          advanceStage();
        }
      }, 4000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, currentStageId, exceptionInjected]);

  // Handle Inject Exception
  const triggerException = (customReason?: string) => {
    const reasons = [
      'Customs Hold: Missing HS code paperwork mismatch',
      'Port Congestion: Loading crane maintenance delay',
      'Weather Alert: Force Majeure rerouting due to storm',
      'Weight Mismatch: Scaled weigh-bridge flag raised'
    ];
    const reason = customReason || reasons[Math.floor(Math.random() * reasons.length)];
    setExceptionInjected(reason);
    setIsPlaying(false);
    addLog(`⚠️ ALERT: Exception Injected - ${reason}`, 'error');
    addLog(`🚨 Transit put ON HOLD. Resolving exception...`, 'warning');
  };

  // Resolve Exception
  const resolveException = () => {
    setExceptionInjected(null);
    addLog(`✅ Exception resolved successfully! Resuming workflow.`, 'success');
    setIsPlaying(true);
  };

  // Reset simulator
  const resetSimulation = () => {
    setIsPlaying(false);
    setOrderPlaced(false);
    setCurrentStageId(0);
    setExceptionInjected(null);
    setLogs([]);
  };

  return (
    <DashboardLayout title="Logistics Simulator" subtitle="Configure and visualize a real-life supply chain order flow">
      <div className="max-w-6xl mx-auto">
        {!orderPlaced ? (
          /* Step 1: Order Placement Form */
          <div className="glass-card p-6 md:p-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-xl">
                <Cpu size={24} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Simulation Setup</h2>
                <p className="text-sm text-surface-400">Configure simulated order details to generate the tracker</p>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Customer Name
                  </label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-3.5 text-surface-500" />
                    <input
                      type="text"
                      className="form-input pl-10"
                      value={form.contactName}
                      onChange={e => setForm({ ...form, contactName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-3.5 text-surface-500" />
                    <input
                      type="text"
                      className="form-input pl-10"
                      value={form.mobileNumber}
                      onChange={e => setForm({ ...form, mobileNumber: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Pickup Origin Hub
                  </label>
                  <select
                    className="form-input"
                    value={form.originHub}
                    onChange={e => setForm({ ...form, originHub: e.target.value })}
                  >
                    <option value="WH-MUM">Mumbai Central Warehouse (WH-MUM)</option>
                    <option value="WH-DEL">Delhi NCR Distribution (WH-DEL)</option>
                    <option value="WH-SGP">Singapore Hub (WH-SGP)</option>
                    <option value="WH-DXB">Dubai Logistics Park (WH-DXB)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Transport Mode
                  </label>
                  <select
                    className="form-input"
                    value={form.transportMode}
                    onChange={e => setForm({ ...form, transportMode: e.target.value as any })}
                  >
                    <option value="sea">🛳️ Ocean Cargo (Sea Freight)</option>
                    <option value="air">✈️ Air Express (Air Freight)</option>
                    <option value="road">🚛 Ground Dispatch (Road Freight)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Delivery Address (Destination)
                  </label>
                  <div className="relative">
                    <Home size={16} className="absolute left-3.5 top-3.5 text-surface-500" />
                    <input
                      type="text"
                      className="form-input pl-10"
                      value={form.deliveryAddress}
                      onChange={e => setForm({ ...form, deliveryAddress: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-surface-400 mb-2">
                    Cargo / Item Details
                  </label>
                  <div className="relative">
                    <Package size={16} className="absolute left-3.5 top-3.5 text-surface-500" />
                    <input
                      type="text"
                      className="form-input pl-10"
                      value={form.cargoDescription}
                      onChange={e => setForm({ ...form, cargoDescription: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-surface-800 flex justify-end">
                <button type="submit" className="btn-primary flex items-center gap-2 px-8">
                  <span>Place Simulated Order</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Step 2: Simulation Board */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* Left side: Controls and Tracking Details */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Active Tracker Card */}
              <div className="glass-card p-6 relative overflow-hidden">
                {/* Exception Overlay Alert */}
                {exceptionInjected && (
                  <div className="absolute inset-0 bg-rose-950/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-6 text-center">
                    <ShieldAlert size={48} className="text-rose-500 animate-bounce mb-2" />
                    <h3 className="text-lg font-bold text-white">Transit Exception Injected!</h3>
                    <p className="text-sm text-surface-300 max-w-md mt-1 mb-4">{exceptionInjected}</p>
                    <button 
                      onClick={resolveException}
                      className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold shadow-lg transition-colors flex items-center gap-2"
                    >
                      <CheckCircle2 size={16} />
                      <span>Resolve & Resume</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-brand-400">Live Simulator</span>
                    <h2 className="text-xl font-bold text-white mt-1">Shipment Transit Tracker</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={clsx(
                      "px-2.5 py-0.5 rounded-full text-xs font-semibold animate-pulse",
                      isPlaying ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    )}>
                      {isPlaying ? 'ACTIVE SIMULATION' : 'PAUSED'}
                    </span>
                  </div>
                </div>

                {/* Progress Visualizer */}
                <div className="mb-8 p-4 bg-surface-900/40 border border-surface-800 rounded-xl">
                  <div className="flex justify-between text-xs text-surface-400 mb-4">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} className="text-brand-400" />
                      <span className="font-semibold">{HUB_COORDINATES[form.originHub]}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Home size={12} className="text-surface-400" />
                      <span className="font-semibold truncate max-w-[150px]">{form.deliveryAddress}</span>
                    </div>
                  </div>

                  {/* Route line with moving vehicle */}
                  <div className="relative h-6 bg-surface-900 rounded-full flex items-center px-1 border border-surface-800">
                    <div 
                      className="absolute left-1 right-1 h-1 bg-brand-500/30 rounded-full"
                    />
                    {/* Animated Fill Progress */}
                    <div 
                      className="absolute left-1 h-1 bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-1000"
                      style={{ width: `${(currentStageId / (STAGES.length - 1)) * 100}%` }}
                    />
                    
                    {/* Vehicle Node */}
                    <div 
                      className="absolute w-8 h-8 rounded-full bg-brand-600 border border-brand-400 text-white flex items-center justify-center shadow-lg shadow-brand-900/50 transition-all duration-1000"
                      style={{ 
                        left: `calc(${Math.min(96, (currentStageId / (STAGES.length - 1)) * 100)}%)`,
                        transform: 'translateX(0%)'
                      }}
                    >
                      {form.transportMode === 'sea' ? <Ship size={14} /> : form.transportMode === 'air' ? <Plane size={14} /> : <Truck size={14} />}
                    </div>
                  </div>

                  <div className="flex justify-between text-[10px] text-surface-500 mt-2 font-mono">
                    <span>0% (Origin)</span>
                    <span>50% (Transit)</span>
                    <span>100% (Delivered)</span>
                  </div>
                </div>

                {/* Active Stage Detail */}
                <div className="p-4 bg-brand-500/5 border border-brand-500/10 rounded-xl flex gap-4">
                  <div className="p-3 bg-brand-600/10 text-brand-400 rounded-lg h-fit">
                    <Activity size={20} className={clsx(isPlaying && "animate-spin")} />
                  </div>
                  <div>
                    <div className="text-xs text-surface-500 font-medium font-mono">STAGE {currentStageId + 1} OF {STAGES.length}</div>
                    <h4 className="text-base font-bold text-white mt-0.5">{STAGES[currentStageId].label}</h4>
                    <p className="text-sm text-surface-400 mt-1">{STAGES[currentStageId].desc}</p>
                  </div>
                </div>
              </div>

              {/* Simulation Controls */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Simulation Control Panel</h3>
                <div className="flex flex-wrap gap-4">
                  {/* Play/Pause */}
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className={clsx(
                      "px-5 py-2.5 rounded-lg font-semibold flex items-center gap-2 transition-colors",
                      isPlaying 
                        ? "bg-amber-600 hover:bg-amber-500 text-white" 
                        : "bg-brand-600 hover:bg-brand-500 text-white"
                    )}
                  >
                    {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                    <span>{isPlaying ? 'Pause Simulation' : 'Auto-Play'}</span>
                  </button>

                  {/* Manual Step Forward */}
                  <button
                    onClick={advanceStage}
                    disabled={isPlaying || currentStageId >= STAGES.length - 1}
                    className="btn-secondary px-4 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                  >
                    <span>Step Forward</span>
                    <ArrowRight size={14} />
                  </button>

                  {/* Inject Exception */}
                  <button
                    onClick={() => triggerException()}
                    disabled={currentStageId < 2 || currentStageId >= STAGES.length - 2}
                    className="px-4 py-2.5 bg-rose-900/20 border border-rose-500/30 text-rose-400 hover:bg-rose-900/30 rounded-lg font-semibold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 ml-auto"
                  >
                    <AlertTriangle size={14} />
                    <span>Inject Exception</span>
                  </button>

                  {/* Reset */}
                  <button
                    onClick={resetSimulation}
                    className="px-4 py-2.5 bg-surface-800 hover:bg-surface-700 text-surface-300 rounded-lg font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw size={14} />
                    <span>Reset Setup</span>
                  </button>
                </div>
              </div>

              {/* Simulated Logs Terminal */}
              <div className="glass-card overflow-hidden">
                <div className="px-5 py-3 border-b border-surface-800 bg-surface-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-mono text-surface-400">Live Logistics Console Logs</span>
                  </div>
                  <button 
                    onClick={() => setLogs([])}
                    className="text-[10px] text-surface-500 hover:text-surface-300 font-mono"
                  >
                    Clear Logs
                  </button>
                </div>
                <div 
                  ref={logContainerRef}
                  className="p-4 h-56 bg-surface-950 font-mono text-xs overflow-y-auto space-y-1.5 scrollbar-thin"
                >
                  {logs.length === 0 ? (
                    <div className="text-surface-600 text-center py-10">No events logged yet. Start simulation to inspect.</div>
                  ) : (
                    logs.map((log, index) => (
                      <div key={index} className="flex gap-2.5 items-start">
                        <span className="text-surface-600">{log.timestamp}</span>
                        <span className={clsx("flex-1", {
                          'text-emerald-400': log.type === 'success',
                          'text-amber-400': log.type === 'warning',
                          'text-rose-400 font-bold': log.type === 'error',
                          'text-surface-300': log.type === 'info'
                        })}>
                          {log.message}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Right side: Telemetry & Warehouse State */}
            <div className="space-y-6">
              {/* Telemetry Stats */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Carrier Telemetry</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs text-surface-400 mb-1.5">
                      <span>Simulated Speed</span>
                      <span className="font-semibold text-white">{stats.speed} {form.transportMode === 'air' ? 'km/h' : form.transportMode === 'sea' ? 'knots' : 'km/h'}</span>
                    </div>
                    <div className="h-1.5 bg-surface-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-500 rounded-full transition-all duration-1000"
                        style={{ width: `${form.transportMode === 'air' ? (stats.speed / 950) * 100 : (stats.speed / 80) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-surface-400 mb-1.5">
                      <span>Distance Traveled</span>
                      <span className="font-semibold text-white">{stats.distanceTraveled} km</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-surface-400 mb-1.5">
                      <span>Estimated Time Remaining</span>
                      <span className="font-semibold text-white">{stats.etaHours} hours</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-surface-400 mb-1.5">
                      <span>Fuel / Battery Consumed</span>
                      <span className="font-semibold text-white">{stats.fuelConsumed} L</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warehouse Monitoring Simulator */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Origin Hub Utilization ({form.originHub})</h3>
                <div className="flex flex-col items-center justify-center py-4">
                  {/* Storage utilization circle */}
                  <div className="relative w-36 h-36 rounded-full border-4 border-surface-800 flex items-center justify-center bg-surface-900/50">
                    {/* SVG progress circle */}
                    <svg className="absolute -rotate-90 w-full h-full p-1">
                      <circle
                        cx="68"
                        cy="68"
                        r="60"
                        className="stroke-brand-500 fill-none transition-all duration-1000"
                        strokeWidth="6"
                        strokeDasharray="377"
                        strokeDashoffset={377 - (377 * stats.warehouseSpace) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="text-center">
                      <span className="text-2xl font-bold text-white">{stats.warehouseSpace}%</span>
                      <p className="text-[10px] text-surface-500 uppercase tracking-wider mt-0.5">Capacity Used</p>
                    </div>
                  </div>
                  <p className="text-xs text-surface-400 text-center mt-6">
                    Seeding and scanning tasks are currently occupying space at the origin hub.
                  </p>
                </div>
              </div>

              {/* Customer Receipt Preview */}
              <div className="glass-card p-5 border border-surface-800 bg-surface-900/20">
                <h3 className="text-sm font-semibold text-white mb-4">Simulated Receipt Details</h3>
                <div className="space-y-2.5 text-xs text-surface-400 font-mono">
                  <div className="flex justify-between border-b border-surface-800 pb-1.5">
                    <span>CUSTOMER:</span>
                    <span className="text-surface-200">{form.contactName}</span>
                  </div>
                  <div className="flex justify-between border-b border-surface-800 pb-1.5">
                    <span>CONTACT:</span>
                    <span className="text-surface-200">{form.mobileNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-surface-800 pb-1.5">
                    <span>CARGO:</span>
                    <span className="text-surface-200 max-w-[150px] truncate text-right">{form.cargoDescription}</span>
                  </div>
                  <div className="flex justify-between border-b border-surface-800 pb-1.5">
                    <span>ORIGIN:</span>
                    <span className="text-surface-200">{form.originHub} Hub</span>
                  </div>
                  <div className="flex justify-between pb-0.5">
                    <span>DESTINATION:</span>
                    <span className="text-surface-200 max-w-[150px] truncate text-right">{form.deliveryAddress}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
