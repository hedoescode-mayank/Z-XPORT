'use client';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { clsx } from 'clsx';

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  color?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan';
  loading?: boolean;
}

const COLOR_MAP = {
  blue:    { bg: 'from-blue-500/10 to-blue-600/5',    icon: 'bg-blue-500/20 text-blue-400',    text: 'text-blue-400',    border: 'border-blue-500/20' },
  emerald: { bg: 'from-emerald-500/10 to-emerald-600/5', icon: 'bg-emerald-500/20 text-emerald-400', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  amber:   { bg: 'from-amber-500/10 to-amber-600/5',  icon: 'bg-amber-500/20 text-amber-400',  text: 'text-amber-400',  border: 'border-amber-500/20' },
  rose:    { bg: 'from-rose-500/10 to-rose-600/5',    icon: 'bg-rose-500/20 text-rose-400',    text: 'text-rose-400',   border: 'border-rose-500/20' },
  purple:  { bg: 'from-purple-500/10 to-purple-600/5', icon: 'bg-purple-500/20 text-purple-400', text: 'text-purple-400', border: 'border-purple-500/20' },
  cyan:    { bg: 'from-cyan-500/10 to-cyan-600/5',    icon: 'bg-cyan-500/20 text-cyan-400',    text: 'text-cyan-400',   border: 'border-cyan-500/20' },
};

export default function StatCard({
  label, value, subValue, change, changeLabel, icon, color = 'blue', loading = false
}: StatCardProps) {
  const c = COLOR_MAP[color];

  return (
    <div className={clsx(
      'glass-card p-5 relative overflow-hidden transition-transform duration-200 hover:-translate-y-0.5',
      `border ${c.border}`
    )}>
      {/* Gradient background blob */}
      <div className={clsx('absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none', c.bg)} />

      <div className="relative">
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">{label}</p>
          {icon && (
            <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center', c.icon)}>
              {icon}
            </div>
          )}
        </div>

        {loading ? (
          <div className="h-8 w-24 bg-surface-700 rounded animate-pulse" />
        ) : (
          <div className={clsx('text-2xl font-bold', c.text)}>{value}</div>
        )}

        {subValue && !loading && (
          <p className="text-xs text-surface-500 mt-1">{subValue}</p>
        )}

        {change !== undefined && !loading && (
          <div className="flex items-center gap-1 mt-2">
            {change > 0 ? (
              <TrendingUp size={13} className="text-emerald-400" />
            ) : change < 0 ? (
              <TrendingDown size={13} className="text-rose-400" />
            ) : (
              <Minus size={13} className="text-surface-500" />
            )}
            <span className={clsx('text-xs font-medium',
              change > 0 ? 'text-emerald-400' : change < 0 ? 'text-rose-400' : 'text-surface-500'
            )}>
              {Math.abs(change)}% {changeLabel || ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
