'use client';
import { Bell, Search, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/track/${searchQuery.trim().toUpperCase()}`);
    }
  };

  return (
    <header className="h-16 bg-surface-900/80 backdrop-blur border-b border-surface-800 flex items-center px-6 gap-4 sticky top-0 z-10">
      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-base font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-xs text-surface-500">{subtitle}</p>}
      </div>

      {/* Quick search */}
      <form onSubmit={handleSearch} className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Track shipment..."
          className="pl-9 pr-3 py-1.5 bg-surface-800 border border-surface-700 rounded-lg text-sm text-surface-300 placeholder-surface-500 focus:outline-none focus:border-brand-500 w-48 focus:w-64 transition-all"
        />
      </form>

      {/* Notifications placeholder */}
      <button className="relative p-2 hover:bg-surface-800 rounded-lg transition-colors">
        <Bell size={18} className="text-surface-400" />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full" />
      </button>

      {/* Refresh */}
      <button
        onClick={() => window.location.reload()}
        className="p-2 hover:bg-surface-800 rounded-lg transition-colors"
        title="Refresh"
      >
        <RefreshCw size={16} className="text-surface-400" />
      </button>
    </header>
  );
}
