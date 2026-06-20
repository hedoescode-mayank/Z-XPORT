'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, MotionValue, useMotionTemplate } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Menu, X, Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram } from 'lucide-react';
import Image from 'next/image';

const HERO_SLIDES = [
  {
    image: '/hero-truck.png',
    title: 'Fleet Operations',
    desc: 'Automated ground dispatch and moving vehicles simulation.'
  },
  {
    image: '/hero-warehouse.png',
    title: 'Smart Warehouses',
    desc: 'Dynamic cargo sorting, barcoding, and real-time inventory.'
  },
  {
    image: '/hero-tracker.png',
    title: 'IoT Tag Verification',
    desc: 'Biometric physical locking sensors to prevent remote tampering.'
  },
  {
    image: '/hero-map.png',
    title: 'Global Delivery Analytics',
    desc: 'Restoring sovereignty and complete control over shipments.'
  }
];

// --- Helper Component for Scrubbing Numbers ---
function ScrubNumber({ value, suffix = "" }: { value: MotionValue<number>, suffix?: string }) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  
  useEffect(() => {
    return value.on("change", (latest) => {
      if (nodeRef.current) {
        // format to 1 decimal if less than 100 to look like a precise metric, otherwise round
        let displayVal = latest > 1000 ? Math.round(latest).toLocaleString('en-US') : Math.round(latest * 10) / 10;
        if (latest > 1000) displayVal = Math.round(latest).toLocaleString('en-US');
        nodeRef.current.textContent = displayVal + suffix;
      }
    });
  }, [value, suffix]);

  return <span ref={nodeRef}>0{suffix}</span>;
}

// --- Live Metrics Section ---
function LiveMetricsSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "center center"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  // Counters
  const shipmentsCount = useTransform(smoothProgress, [0, 1], [0, 2500000]);
  const countriesCount = useTransform(smoothProgress, [0, 1], [0, 150]);
  const uptimeCount = useTransform(smoothProgress, [0, 1], [0, 99.9]);

  const opacity = useTransform(smoothProgress, [0, 0.3], [0, 1]);
  const y = useTransform(smoothProgress, [0, 0.5], [50, 0]);

  return (
    <motion.section ref={ref} style={{ opacity, y }} className="py-16 max-w-7xl mx-auto px-6 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 rounded-2xl bg-[#0e1017]/80 border border-[#1f2833]/60 backdrop-blur-md shadow-2xl">
        <div className="text-center space-y-2">
          <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tighter">
            <ScrubNumber value={shipmentsCount} suffix="+" />
          </div>
          <div className="text-sm font-bold text-[#e31b23] uppercase tracking-widest">Shipments Tracked</div>
        </div>
        <div className="text-center space-y-2 border-y md:border-y-0 md:border-x border-[#1f2833]/60 py-6 md:py-0">
          <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tighter">
            <ScrubNumber value={countriesCount} />
          </div>
          <div className="text-sm font-bold text-[#e31b23] uppercase tracking-widest">Countries Served</div>
        </div>
        <div className="text-center space-y-2">
          <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tighter">
            <ScrubNumber value={uptimeCount} suffix="%" />
          </div>
          <div className="text-sm font-bold text-[#e31b23] uppercase tracking-widest">System Uptime</div>
        </div>
      </div>
    </motion.section>
  );
}

// --- Benefits Section (Unwrapping Image) ---
function BenefitsSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "center center"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 50, damping: 20 });

  // Left column slide-in
  const textX = useTransform(smoothProgress, [0, 1], [-150, 0]);
  const textOpacity = useTransform(smoothProgress, [0, 0.8], [0, 1]);

  // Right column image unwrap
  const clipPath = useTransform(smoothProgress, [0, 1], ["inset(100% 0 0 0)", "inset(0% 0 0 0)"]);
  const imageScale = useTransform(smoothProgress, [0, 1], [1.3, 1]);

  return (
    <section ref={ref} className="py-24 max-w-7xl mx-auto px-6 overflow-hidden relative z-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Benefit List */}
        <motion.div style={{ x: textX, opacity: textOpacity }} className="lg:col-span-6 space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white">End-to-End Supply Chain Visibility</h2>
            <p className="text-[#8f94a6]">Everything you need to manage global logistics operations from a single platform</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              { title: 'Real-Time Tracking', desc: 'Track shipments across 17 stages with live status updates.' },
              { title: 'Exception Management', desc: 'Proactively resolve delays, damages, and customs issues.' },
              { title: 'Fleet & Dispatch', desc: 'Manage vehicles and vessels with intelligent route optimization.' },
              { title: 'Finance & Invoicing', desc: 'Automated invoicing and payment tracking across all operations.' }
            ].map((b, i) => (
              <div key={i} className="space-y-2 p-4 border-l-2 border-[#e31b23]/20 hover:border-[#e31b23] transition-colors">
                <h3 className="text-base font-bold text-white">{b.title}</h3>
                <p className="text-sm text-[#8f94a6] leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Image Side (Unwrap) */}
        <div className="lg:col-span-6 relative h-full">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#ff9e3d]/20 to-transparent blur-lg opacity-30" />
          <motion.div 
            style={{ clipPath }} 
            className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-[#1f2833]/80 shadow-2xl"
          >
            <motion.div style={{ scale: imageScale }} className="w-full h-full">
              <Image
                src="/shipment-illustration.png"
                alt="Z-XPORT Global Sea and Air Shipment Logistics"
                fill
                className="object-cover"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10]/80 via-transparent to-transparent pointer-events-none" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// --- Unified Console Section (3D TV effect) ---
function UnifiedConsoleSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "center center"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  // Text fade in and slide up
  const textOpacity = useTransform(smoothProgress, [0, 0.6], [0, 1]);
  const textY = useTransform(smoothProgress, [0, 0.6], [50, 0]);

  // TV 3D Transform
  // Start rotated back on the X axis, scale down, and fade in
  const tvRotateX = useTransform(smoothProgress, [0, 1], [40, 0]);
  const tvScale = useTransform(smoothProgress, [0, 1], [0.8, 1]);
  const tvY = useTransform(smoothProgress, [0, 1], [100, 0]);
  const tvOpacity = useTransform(smoothProgress, [0, 0.8], [0, 1]);
  const tvBrightness = useTransform(smoothProgress, [0.3, 1], [0.3, 1]);

  return (
    <section ref={ref} className="py-24 max-w-7xl mx-auto px-6 border-t border-[#1f2833]/40 relative z-10 [perspective:1200px]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left info column */}
        <motion.div style={{ opacity: textOpacity, y: textY }} className="lg:col-span-5 space-y-6">
          <span className="text-xs font-mono uppercase tracking-widest text-[#e31b23]">Unified Console</span>
          <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight">
            One Control Center.<br />
            Infinite Scale.
          </h2>
          <p className="text-[#8f94a6] text-base leading-relaxed">
            Z-XPORT simplifies complex supply chain logistics by centralizing dispatch, tracking, billing, and customs clearings into a single dashboard. 
          </p>
          <div className="space-y-4 pt-2">
            {[
              { title: 'Interactive Routing Maps', desc: 'Watch freight and truck routes update with live weather and transit telemetry.' },
              { title: 'Multi-Warehouse Barcoding', desc: 'Scan and log packages instantly into local inventory databases.' },
              { title: 'Biometric Tamper Protection', desc: 'Receive immediate alerts if freight lock integrity is compromised.' }
            ].map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-5 h-5 rounded-full bg-[#e31b23]/10 text-[#e31b23] flex items-center justify-center text-xs font-bold font-mono mt-1">✓</div>
                <div>
                  <h4 className="text-white font-bold text-sm">{item.title}</h4>
                  <p className="text-[#8f94a6] text-xs mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right browser-frame image column (3D TV) */}
        <div className="lg:col-span-7 w-full relative">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-[#e31b23]/40 to-transparent blur-lg opacity-40" />
          
          <motion.div 
            style={{ 
              rotateX: tvRotateX, 
              scale: tvScale, 
              y: tvY,
              opacity: tvOpacity,
              filter: useMotionTemplate`brightness(${tvBrightness})`
            }}
            className="relative bg-[#0e1017] border border-[#1f2833] rounded-2xl overflow-hidden shadow-2xl origin-bottom [transform-style:preserve-3d]"
          >
            {/* Browser Header Bar */}
            <div className="bg-[#0b0c10] border-b border-[#1f2833] px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="bg-[#1f2833]/40 rounded px-3 py-1 text-[10px] font-mono text-[#8f94a6] mx-auto w-1/2 text-center select-none truncate">
                console.zxport.com/dashboard
              </div>
            </div>
            
            {/* Dashboard Preview Image */}
            <div className="relative aspect-[16/10] w-full">
              <Image
                src="/ui-dashboard-preview.png"
                alt="Z-XPORT Dashboard Preview"
                fill
                className="object-cover"
              />
            </div>
            
            {/* Overlay reflection effect for the screen */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// --- Main Page Component ---
export default function PublicHomePage() {
  const { isAuthenticated } = useAuthStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Global Parallax background drift
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 80, damping: 25, restDelta: 0.001 });

  const bgY1 = useTransform(smoothProgress, [0, 1], ['0px', '220px']);
  const bgY2 = useTransform(smoothProgress, [0, 1], ['0px', '-120px']);
  const bgY3 = useTransform(smoothProgress, [0, 1], ['0px', '450px']);
  
  const bgScale1 = useTransform(smoothProgress, [0, 0.5, 1], [1, 1.06, 1.12]);
  const bgScale2 = useTransform(smoothProgress, [0, 0.5, 1], [1.12, 1.02, 0.92]);
  const bgScale3 = useTransform(smoothProgress, [0, 0.5, 1], [0.95, 1.05, 1.15]);

  const bgOpacity1 = useTransform(smoothProgress, [0, 0.5, 1], [0.15, 0.28, 0.18]);
  const bgOpacity2 = useTransform(smoothProgress, [0, 0.5, 1], [0.12, 0.22, 0.14]);
  const bgOpacity3 = useTransform(smoothProgress, [0, 0.5, 1], [0.10, 0.18, 0.12]);
  
  const bgRotate1 = useTransform(smoothProgress, [0, 1], [-2, -6]);
  const bgRotate2 = useTransform(smoothProgress, [0, 1], [2, 6]);
  const bgRotate3 = useTransform(smoothProgress, [0, 1], [-4, 2]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex(prev => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans selection:bg-[#e31b23] selection:text-white overflow-x-hidden relative">
      
      {/* ========== RED AMBIENT TECH GRID & GLOWS ========== */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[linear-gradient(rgba(227,27,35,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(227,27,35,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
      
      <motion.div
        className="fixed -top-40 -left-40 w-96 h-96 rounded-full bg-[#e31b23]/10 blur-[130px] pointer-events-none z-0"
        style={{ y: useTransform(smoothProgress, [0, 1], ['0px', '80px']) }}
      />
      <motion.div
        className="fixed top-[60vh] -right-40 w-[550px] h-[550px] rounded-full bg-[#e31b23]/8 blur-[160px] pointer-events-none z-0"
        style={{ y: useTransform(smoothProgress, [0, 1], ['0px', '-100px']) }}
      />

      {/* ========== PARALLAX BACKGROUND HUD LAYERS ========== */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center"
        style={{ y: bgY1, scale: bgScale1, opacity: bgOpacity1, rotate: bgRotate1 }}
      >
        <div className="relative w-[1000px] h-[1000px] select-none opacity-40">
          <svg className="w-full h-full text-[#e31b23]/10" viewBox="0 0 1000 1000" fill="none">
            <circle cx="500" cy="500" r="400" stroke="currentColor" strokeWidth="1" strokeDasharray="5 5" />
            <circle cx="500" cy="500" r="300" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="500" cy="500" r="200" stroke="currentColor" strokeWidth="1.5" strokeDasharray="10 15" />
            <ellipse cx="500" cy="500" rx="400" ry="120" stroke="currentColor" strokeWidth="1" />
            <ellipse cx="500" cy="500" rx="120" ry="400" stroke="currentColor" strokeWidth="1" />
            <path d="M200 500 Q350 300 500 500 T800 500" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
            <path d="M300 300 Q500 100 700 300" stroke="url(#bgGridGrad)" strokeWidth="2" />
            <path d="M300 700 Q500 900 700 700" stroke="currentColor" strokeWidth="1" />
            <circle cx="200" cy="500" r="6" fill="#e31b23" opacity="0.8" />
            <circle cx="500" cy="500" r="8" fill="#ff9e3d" opacity="0.8" />
            <circle cx="800" cy="500" r="6" fill="#e31b23" opacity="0.8" />
            <circle cx="300" cy="300" r="4" fill="#fff" />
            <circle cx="700" cy="300" r="4" fill="#fff" />
            <defs>
              <linearGradient id="bgGridGrad" x1="300" y1="300" x2="700" y2="300" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#e31b23" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#ff9e3d" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </motion.div>

      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-start justify-end pt-[15vh] pr-[5vw]"
        style={{ y: bgY2, scale: bgScale2, opacity: bgOpacity2, rotate: bgRotate2 }}
      >
        <div className="relative w-[360px] h-[360px] select-none opacity-30">
          <svg className="w-full h-full text-[#e31b23]/20" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" />
            <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="0.5" />
            <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="2" strokeDasharray="40 10 5 10" />
            <line x1="100" y1="10" x2="100" y2="190" stroke="currentColor" strokeWidth="0.5" />
            <line x1="10" y1="100" x2="190" y2="100" stroke="currentColor" strokeWidth="0.5" />
            <text x="105" y="25" fill="currentColor" fontSize="6" fontFamily="monospace">N 00.0°</text>
            <text x="165" y="105" fill="currentColor" fontSize="6" fontFamily="monospace">E 90.0°</text>
            <text x="105" y="185" fill="currentColor" fontSize="6" fontFamily="monospace">S 180.0°</text>
            <text x="15" y="105" fill="currentColor" fontSize="6" fontFamily="monospace">W 270.0°</text>
          </svg>
        </div>
      </motion.div>

      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-end justify-start pb-[10vh] pl-[8vw]"
        style={{ y: bgY3, scale: bgScale3, opacity: bgOpacity3, rotate: bgRotate3 }}
      >
        <div className="p-5 border border-[#e31b23]/20 bg-[#0e1017]/80 backdrop-blur-md rounded-xl shadow-[0_0_30px_rgba(227,27,35,0.08)] max-w-[280px] w-full select-none text-left">
          <div className="flex items-center justify-between mb-3 border-b border-[#1f2833] pb-2">
            <span className="text-[10px] font-mono text-[#e31b23] tracking-widest font-bold">SYSTEM CORE METRIC</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[11px]">
              <span className="text-[#8f94a6] font-mono">ON-TIME DELIVERY</span>
              <span className="text-white font-mono font-bold">98.4%</span>
            </div>
            <div className="w-full bg-[#1f2833] h-1 rounded-full overflow-hidden">
              <div className="bg-[#e31b23] h-full w-[98.4%]" />
            </div>
            <div className="flex justify-between text-[11px] pt-1">
              <span className="text-[#8f94a6] font-mono">ACTIVE VESSELS</span>
              <span className="text-white font-mono font-bold">142 / 150</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-[#8f94a6] font-mono">SYS_LATENCY</span>
              <span className="text-emerald-400 font-mono font-bold">14ms</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ========== MAIN CONTENT (above parallax layers) ========== */}
      <div className="relative z-10">

        <header className="sticky top-0 z-50 bg-[#0b0c10]/90 border-b border-[#1f2833]/40 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <Image src="/zxport-logo.png" alt="Z-XPORT" width={160} height={50} className="h-11 w-auto" priority />
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide">
              <Link href="/products" className="text-white hover:text-[#e31b23] transition-colors">Products</Link>
              <Link href="/company" className="text-[#8f94a6] hover:text-[#e31b23] transition-colors">Company</Link>
              <Link href="/company#careers" className="text-[#8f94a6] hover:text-[#e31b23] transition-colors">Careers</Link>
            </nav>

            <div className="hidden md:flex items-center gap-4">
              {isAuthenticated ? (
                <Link href="/dashboard" className="px-6 py-2.5 bg-[#e31b23] text-white font-bold rounded-lg hover:bg-[#ff2d2d] transition-colors flex items-center gap-1.5 shadow-lg shadow-[#e31b23]/20 text-sm">
                  <span>Go to Dashboard</span>
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-bold text-white hover:text-[#e31b23] transition-colors">
                    Sign In
                  </Link>
                  <Link href="/products#get-a-demo" className="px-6 py-2.5 bg-transparent border border-[#e31b23]/30 text-[#e31b23] hover:border-[#e31b23] hover:bg-[#e31b23]/5 font-bold rounded-lg transition-all text-sm">
                    Get a Demo
                  </Link>
                </>
              )}
            </div>

            <button className="md:hidden text-white hover:text-[#e31b23]" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden bg-[#0b0c10] border-b border-[#1f2833] px-6 py-8 space-y-4 flex flex-col">
              <Link href="/products" className="text-white text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Products</Link>
              <Link href="/company" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Company</Link>
              <Link href="/company#careers" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Careers</Link>
              <div className="pt-4 border-t border-[#1f2833] flex flex-col gap-3">
                {isAuthenticated ? (
                  <Link href="/dashboard" className="w-full text-center py-3 bg-[#e31b23] text-white font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="w-full text-center py-3 bg-[#1f2833] text-white font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                      Sign In
                    </Link>
                    <Link href="/products#get-a-demo" className="w-full text-center py-3 border border-[#e31b23]/40 text-[#e31b23] font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                      Get a Demo
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Hero Section */}
        <section className="relative min-h-[calc(100vh-80px)] flex items-center py-16 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.15, delayChildren: 0.1 }
                }
              }}
              className="lg:col-span-6 space-y-6"
            >
              <motion.div variants={{ hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } } }}>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e31b23]/10 text-[#e31b23] border border-[#e31b23]/20 tracking-wide shadow-[0_0_15px_rgba(227,27,35,0.15)]">
                  Enterprise Logistics ERP Platform
                </span>
              </motion.div>
              
              <motion.h1 
                variants={{ hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } } }} 
                className="text-4xl md:text-5xl lg:text-7xl font-black text-white leading-tight"
              >
                Global Freight.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e31b23] to-[#ff9e3d]">Total Control.</span>
              </motion.h1>
              
              <motion.p 
                variants={{ hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } } }} 
                className="text-lg text-[#8f94a6] leading-relaxed max-w-xl"
              >
                Z-XPORT delivers end-to-end supply chain visibility across freight forwarding, warehousing, container tracking and multi-country operations.
              </motion.p>
              
              <motion.div 
                variants={{ hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } } }} 
                className="flex flex-wrap gap-4 pt-4"
              >
                <Link href="/products#get-a-demo" className="px-8 py-3.5 bg-gradient-to-r from-[#e31b23] to-[#cc181f] text-white font-bold rounded-lg hover:shadow-[0_0_25px_rgba(227,27,35,0.35)] hover:scale-105 transition-all flex items-center gap-2">
                  <span>Get a Demo</span>
                  <ArrowRight size={16} />
                </Link>
                <Link href="/products" className="px-8 py-3.5 bg-[#0b0c10] border border-[#1f2833] text-white hover:bg-[#1f2833]/50 hover:border-[#8f94a6]/30 font-bold rounded-lg transition-all">
                  The Technology
                </Link>
              </motion.div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1], delay: 0.3 }}
              className="lg:col-span-6 w-full h-[400px] md:h-[480px] relative rounded-2xl overflow-hidden border border-[#1f2833]/80 group shadow-[0_0_40px_rgba(227,27,35,0.1)]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={slideIndex}
                  initial={{ opacity: 0, x: 100, scale: 1.05 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -100, scale: 0.95 }}
                  transition={{ duration: 0.7, ease: [0.25, 1, 0.5, 1] }}
                  className="absolute inset-0 w-full h-full"
                >
                  <Image src={HERO_SLIDES[slideIndex].image} alt={HERO_SLIDES[slideIndex].title} fill sizes="(max-w-768px) 100vw, 50vw" className="object-cover" priority />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-[#0b0c10]/40 to-transparent" />
                  <div className="absolute bottom-8 left-8 right-8">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-[#e31b23] animate-pulse" />
                      <div className="text-xs text-[#e31b23] font-mono tracking-widest uppercase">Live Simulation</div>
                    </div>
                    <h3 className="text-2xl font-black text-white mt-1 drop-shadow-lg">{HERO_SLIDES[slideIndex].title}</h3>
                    <p className="text-sm text-[#8f94a6] mt-2 max-w-md">{HERO_SLIDES[slideIndex].desc}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="absolute top-6 right-6 flex gap-2 z-10">
                {HERO_SLIDES.map((_, i) => (
                  <button key={i} onClick={() => setSlideIndex(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === slideIndex ? 'bg-[#e31b23] w-8' : 'bg-white/20 hover:bg-white/40 w-2'}`} />
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Scroll-Linked Sub-sections */}
        <LiveMetricsSection />
        
        {/* Features Grid (Standard Scroll Fade) */}
        <section className="bg-[#0e1017]/75 border-y border-[#1f2833]/40 py-24 backdrop-blur-sm relative z-10">
          <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold text-white">Why Z-XPORT?</h2>
              <p className="text-lg text-[#8f94a6]">
                A production-grade logistics control tower built for global freight forwarding, container tracking, warehouse management, and multi-role operations.
              </p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-12 text-left">
              {[
                { num: '01', title: '17-Stage Workflow', desc: 'Track every shipment from order creation through delivery.' },
                { num: '02', title: '10 Role Dashboards', desc: 'Dedicated views for admins, operations, warehouse, transport.' },
                { num: '03', title: 'Multi-Warehouse', desc: 'Live capacity utilization, inbound/outbound tracking.' },
                { num: '04', title: 'Global Containers', desc: 'Monitor vessels, ports, and containers across international lanes.' }
              ].map((f, i) => (
                <motion.div key={f.num} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.6, delay: i * 0.15 }} whileHover={{ scale: 1.02, borderColor: '#e31b23' }} className="p-6 bg-[#0b0c10] border border-[#1f2833]/80 rounded-xl space-y-4 transition-all duration-300">
                  <div className="text-3xl font-black text-[#e31b23] font-mono">{f.num}</div>
                  <h3 className="text-lg font-bold text-white">{f.title}</h3>
                  <p className="text-sm text-[#8f94a6] leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <BenefitsSection />
        <UnifiedConsoleSection />

        {/* Testimonial Section */}
        <section className="bg-[#0e1017]/80 border-y border-[#1f2833]/40 py-20 backdrop-blur-sm relative z-10">
          <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
            <span className="text-xs font-mono uppercase tracking-widest text-[#e31b23]">Trusted by Enterprise Leaders</span>
            <motion.blockquote
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-xl md:text-2xl font-medium text-white italic leading-relaxed"
            >
              &ldquo;Z-XPORT transformed our logistics operations. We now have complete visibility across 5 warehouses, 200+ shipments, and 8 countries — all from a single dashboard. It&apos;s the control tower we always needed.&rdquo;
            </motion.blockquote>
            <div className="text-sm">
              <cite className="not-italic font-bold text-white block">Rajesh Kumar</cite>
              <span className="text-[#8f94a6] text-xs">VP of Supply Chain, Tata Steel Logistics</span>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 text-center max-w-4xl mx-auto px-6 space-y-6 relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to Transform Your Logistics?</h2>
          <p className="text-lg text-[#8f94a6] max-w-xl mx-auto">
            Join leading enterprises who trust Z-XPORT for their global freight operations
          </p>
          <Link href="/products#get-a-demo" className="inline-flex px-8 py-3.5 bg-[#e31b23] text-white font-black rounded-lg hover:bg-[#ff2d2d] transition-all shadow-lg shadow-[#e31b23]/10 gap-2 items-center">
            <span>Get a Demo</span>
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* Global Footer */}
        <footer className="border-t border-[#1f2833]/40 bg-[#07080b]/85 py-16 backdrop-blur-md relative z-10">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">Subscribe to Our Newsletter</h4>
              {subscribed ? (
                <div className="text-emerald-400 text-sm">Thank you for subscribing!</div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); if (newsletterEmail) setSubscribed(true); }} className="space-y-3">
                  <input type="email" required placeholder="Enter your email here" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} className="w-full px-4 py-3 bg-[#0b0c10] border border-[#1f2833] rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-[#e31b23] text-sm" />
                  <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#8f94a6]">
                    <input type="checkbox" required className="mt-0.5" />
                    <span>Yes, subscribe me to your newsletter.</span>
                  </label>
                  <button type="submit" className="w-full py-3 bg-[#e31b23] text-white font-bold rounded-lg hover:bg-[#ff2d2d] transition-colors text-sm">Subscribe</button>
                </form>
              )}
            </div>
            <div className="hidden md:block md:col-span-1" />
            <div className="md:col-span-2 space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">Navigation</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="/products" className="hover:text-[#e31b23] transition-colors">Products</Link></li>
                <li><Link href="/company" className="hover:text-[#e31b23] transition-colors">Company</Link></li>
                <li><Link href="/company#careers" className="hover:text-[#e31b23] transition-colors">Careers</Link></li>
              </ul>
            </div>
            <div className="md:col-span-4 space-y-4">
              <h4 className="text-sm font-bold text-white tracking-wider uppercase">Contact</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2"><Mail size={14} className="text-[#e31b23]" /> <span>info@zxport.com</span></li>
                <li className="flex items-center gap-2"><Phone size={14} className="text-[#e31b23]" /> <span>+91 22 4000 1234</span></li>
                <li className="flex items-start gap-2"><MapPin size={14} className="text-[#e31b23] mt-0.5" /> <span>Trade Tower, BKC<br />Mumbai, MH 400051</span></li>
              </ul>
              <div className="flex gap-4 pt-2">
                <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Linkedin size={16} /></a>
                <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Twitter size={16} /></a>
                <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Facebook size={16} /></a>
                <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Instagram size={16} /></a>
              </div>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 pt-12 mt-12 border-t border-[#1f2833]/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <Image src="/zxport-logo.png" alt="Z-XPORT" width={100} height={33} className="h-7 w-auto opacity-60" />
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
            <p className="text-surface-600">© 2026 Z-XPORT. All rights reserved.</p>
          </div>
        </footer>

      </div>
    </div>
  );
}
