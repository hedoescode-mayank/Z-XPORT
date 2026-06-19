'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Image from 'next/image';
import GlassCard from '@/components/ui/GlassCard';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState('superadmin@zxport.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      router.replace('/');
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Invalid credentials. Please try again.');
    }
  };

  const DEMO_ACCOUNTS = [
    { label: 'Super Admin', email: 'superadmin@zxport.com', password: 'Admin@123' },
    { label: 'Operations', email: 'ops@zxport.com', password: 'Admin@123' },
    { label: 'Warehouse', email: 'warehouse@zxport.com', password: 'Admin@123' },
    { label: 'Customer', email: 'logistics@tatasteel.com', password: 'Customer@123' },
  ];

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left — branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0c0d12] flex-col items-center justify-center border-r border-surface-800/40">
        {/* Ambient Grid overlay */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-25 bg-[linear-gradient(rgba(227,27,35,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(227,27,35,0.02)_1px,transparent_1px)] bg-[size:30px_30px]" />
        
        {/* Floating brand logo at the top */}
        <div className="absolute top-10 left-12 z-20">
          <Image src="/zxport-logo.png" alt="Z-XPORT" width={180} height={56} className="h-10 w-auto" priority />
        </div>

        {/* Centralized Glassmorphic Logistics Card */}
        <div className="w-full max-w-lg z-10">
          <GlassCard
            title="Enterprise Control Tower"
            description="Unlock complete visibility across freight forwarding, warehouse utilization, and multi-country logistics."
            buttonText="Explore Platform"
            onButtonClick={() => router.push('/products')}
            className="py-10 min-h-0 scale-90 md:scale-95 lg:scale-100"
          />
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Image src="/zxport-logo.png" alt="Z-XPORT" width={140} height={44} className="h-10 w-auto" priority />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Welcome back</h2>
            <p className="text-surface-400 text-sm">Sign in to your logistics platform account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="form-input"
                placeholder="you@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="form-input"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8">
            <p className="text-xs text-surface-500 mb-3 text-center uppercase tracking-wider">Demo Accounts</p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => { setEmail(acc.email); setPassword(acc.password); }}
                  className="p-2.5 bg-surface-800 hover:bg-surface-700 border border-surface-700 hover:border-surface-600 rounded-lg text-left transition-colors"
                >
                  <div className="text-xs font-medium text-surface-200">{acc.label}</div>
                  <div className="text-xs text-surface-500 truncate">{acc.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
