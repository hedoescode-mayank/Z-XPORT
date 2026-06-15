'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    // Route by role
    const role = user?.role;
    if (role === 'customer') router.replace('/dashboard/customer');
    else if (role === 'warehouse_manager') router.replace('/dashboard/warehouse');
    else if (role === 'operations_manager') router.replace('/dashboard/operations');
    else if (role === 'regional_manager' || role === 'country_admin') router.replace('/dashboard/regional');
    else router.replace('/dashboard/admin');
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-950">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-surface-400 text-sm">Redirecting...</p>
      </div>
    </div>
  );
}
