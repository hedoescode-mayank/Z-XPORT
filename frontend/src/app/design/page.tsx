'use client';
import React from 'react';
import GlassCard from '@/components/ui/GlassCard';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function DesignShowcasePage() {
  return (
    <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Return button */}
      <div className="absolute top-6 left-6 z-50">
        <Link href="/" className="flex items-center gap-2 text-white/60 hover:text-white transition-colors font-semibold text-sm">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="text-center mb-8 z-10 max-w-md">
        <h1 className="text-2xl font-bold text-white mb-2">Glassmorphic Card UI Showcase</h1>
        <p className="text-white/40 text-sm">
          A rendering of Fabian Albert&apos;s Pin layout. Accents wobble in the background, light rings rotate, and the front card sits on a blur filter.
        </p>
      </div>

      <div className="w-full max-w-xl flex items-center justify-center">
        <GlassCard 
          onButtonClick={() => alert('Get Started button clicked!')}
        />
      </div>
    </div>
  );
}
