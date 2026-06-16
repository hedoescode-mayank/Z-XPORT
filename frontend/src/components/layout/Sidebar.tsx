'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';
import {
  LayoutDashboard, Ship, Package, Container, AlertTriangle,
  FileText, Building2, Users, Globe, Truck, BarChart3,
  Settings, LogOut, ChevronRight, Bell, Play
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview',        href: '/dashboard/admin',      icon: LayoutDashboard, roles: ['super_admin', 'admin'] },
  { label: 'Operations',      href: '/dashboard/operations', icon: BarChart3,       roles: ['super_admin', 'admin', 'operations_manager'] },
  { label: 'Warehouse',       href: '/dashboard/warehouse',  icon: Building2,       roles: ['super_admin', 'admin', 'warehouse_manager'] },
  { label: 'Regional',        href: '/dashboard/regional',   icon: Globe,           roles: ['super_admin', 'admin', 'regional_manager', 'country_admin'] },
  { label: 'My Dashboard',    href: '/dashboard/customer',   icon: LayoutDashboard, roles: ['customer'] },
  { label: 'Simulation Link', href: '/simulate',             icon: Play },
  { label: 'Shipments',       href: '/shipments',            icon: Ship },
  { label: 'Containers',      href: '/containers',           icon: Container,       roles: ['super_admin', 'admin', 'operations_manager', 'transport_manager'] },
  { label: 'Exceptions',      href: '/exceptions',           icon: AlertTriangle,   roles: ['super_admin', 'admin', 'operations_manager', 'support_agent'] },
  { label: 'Documents',       href: '/documents',            icon: FileText },
  { label: 'Customers',       href: '/customers',            icon: Users,           roles: ['super_admin', 'admin', 'operations_manager', 'finance_manager'] },
  { label: 'Fleet',           href: '/fleet',                icon: Truck,           roles: ['super_admin', 'admin', 'transport_manager'] },
  { label: 'Reports',         href: '/reports',              icon: BarChart3,       roles: ['super_admin', 'admin', 'finance_manager', 'operations_manager'] },
  { label: 'Settings',        href: '/settings',             icon: Settings,        roles: ['super_admin', 'admin'] },
];

const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  country_admin: 'Country Admin',
  regional_manager: 'Regional Manager',
  operations_manager: 'Operations',
  warehouse_manager: 'Warehouse',
  transport_manager: 'Transport',
  finance_manager: 'Finance',
  support_agent: 'Support',
  customer: 'Customer',
};

const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  admin: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  country_admin: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  regional_manager: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
  operations_manager: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  warehouse_manager: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  transport_manager: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  finance_manager: 'text-green-400 bg-green-500/10 border-green-500/20',
  support_agent: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  customer: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const visibleItems = NAV_ITEMS.filter(
    item => !item.roles || !user?.role || item.roles.includes(user.role as UserRole)
  );

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-surface-900 border-r border-surface-800 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-surface-800">
        <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg shadow-brand-900/30">
          Z
        </div>
        <div>
          <div className="text-sm font-bold text-white tracking-tight">Z-XPORT</div>
          <div className="text-xs text-surface-500">Logistics ERP</div>
        </div>
        {/* Live indicator */}
        <div className="ml-auto">
          <div className="live-dot" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={16} />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.5 bg-rose-500/20 text-rose-400 text-xs rounded-full border border-rose-500/30">
                  {item.badge}
                </span>
              )}
              {isActive && <ChevronRight size={14} className="text-brand-400" />}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      {user && (
        <div className="px-3 py-4 border-t border-surface-800">
          <div className="glass-card p-3 mb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-brand-600 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                {user.first_name?.[0]}{user.last_name?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{user.full_name}</div>
                <div className="text-xs text-surface-500 truncate">{user.email}</div>
              </div>
            </div>
            {user.role && (
              <div className="mt-2">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${ROLE_COLORS[user.role as UserRole] || 'text-slate-400'}`}>
                  {ROLE_LABELS[user.role as UserRole] || user.role}
                </span>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="nav-item w-full text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
