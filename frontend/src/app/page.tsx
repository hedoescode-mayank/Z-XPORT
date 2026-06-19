'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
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

export default function PublicHomePage() {
  const { isAuthenticated } = useAuthStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Parallax scroll setup with smooth spring mechanics
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001
  });

  // Smooth transforms for depth effect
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

  // Auto-run Hero Slideshow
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
      
      {/* Ambient Red Glow Blobs */}
      <motion.div
        className="fixed -top-40 -left-40 w-96 h-96 rounded-full bg-[#e31b23]/10 blur-[130px] pointer-events-none z-0"
        style={{ y: useTransform(smoothProgress, [0, 1], ['0px', '80px']) }}
      />
      <motion.div
        className="fixed top-[60vh] -right-40 w-[550px] h-[550px] rounded-full bg-[#e31b23]/8 blur-[160px] pointer-events-none z-0"
        style={{ y: useTransform(smoothProgress, [0, 1], ['0px', '-100px']) }}
      />

      {/* ========== PARALLAX BACKGROUND HUD LAYERS ========== */}
      {/* Layer 1 — Large logo, slow drift, center */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center"
        style={{ y: bgY1, scale: bgScale1, opacity: bgOpacity1, rotate: bgRotate1 }}
      >
        <div className="relative p-10 border border-[#e31b23]/25 bg-[#e31b23]/5 rounded-2xl backdrop-blur-sm shadow-[0_0_60px_rgba(227,27,35,0.18)] max-w-[90vw] w-[1100px] select-none filter drop-shadow-[0_0_40px_rgba(227,27,35,0.3)]">
          {/* Tech HUD corners */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-[#e31b23]/80" />
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-[#e31b23]/80" />
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-[#e31b23]/80" />
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-[#e31b23]/80" />
          
          <div className="absolute top-2 left-8 text-[9px] font-mono text-[#e31b23]/60 tracking-wider">
            SYSTEM_ID: CORE_CONTROLLER // LAT_19.076_LON_72.877
          </div>
          <div className="absolute bottom-2 right-8 text-[9px] font-mono text-[#e31b23]/60 tracking-wider">
            STATUS: ACTIVE // SCANNING...
          </div>
          
          <div className="p-4 flex items-center justify-center">
            <Image src="/zxport-logo.png" alt="" width={1000} height={333} className="w-full h-auto select-none" draggable={false} />
          </div>
        </div>
      </motion.div>

      {/* Layer 2 — Medium logo, medium drift, offset top-right */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-start justify-end pt-[20vh] pr-[6vw]"
        style={{ y: bgY2, scale: bgScale2, opacity: bgOpacity2, rotate: bgRotate2 }}
      >
        <div className="relative p-6 border border-[#e31b23]/20 bg-[#e31b23]/4 rounded-xl backdrop-blur-sm shadow-[0_0_40px_rgba(227,27,35,0.12)] max-w-[50vw] w-[600px] select-none filter drop-shadow-[0_0_30px_rgba(227,27,35,0.2)]">
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#e31b23]/60" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#e31b23]/60" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#e31b23]/60" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#e31b23]/60" />
          
          <div className="absolute top-1 left-6 text-[8px] font-mono text-[#e31b23]/50 tracking-wider">
            NODE: DISPATCH_NODE_02 // SYSTEM_ONLINE
          </div>
          
          <div className="p-2 flex items-center justify-center">
            <Image src="/zxport-logo.png" alt="" width={600} height={200} className="w-full h-auto select-none" draggable={false} />
          </div>
        </div>
      </motion.div>

      {/* Layer 3 — Small logo, fastest drift, bottom-left */}
      <motion.div
        className="fixed inset-0 z-0 pointer-events-none flex items-end justify-start pb-[8vh] pl-[6vw]"
        style={{ y: bgY3, scale: bgScale3, opacity: bgOpacity3, rotate: bgRotate3 }}
      >
        <div className="relative p-4 border border-[#e31b23]/15 bg-[#e31b23]/3 rounded-lg backdrop-blur-sm shadow-[0_0_30px_rgba(227,27,35,0.1)] max-w-[35vw] w-[400px] select-none filter drop-shadow-[0_0_20px_rgba(227,27,35,0.15)]">
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e31b23]/50" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e31b23]/50" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e31b23]/50" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e31b23]/50" />
          
          <div className="absolute top-1 left-5 text-[7px] font-mono text-[#e31b23]/40 tracking-wider">
            SUB_SYS: FLEET_SIM // PARALLAX_OFFSET
          </div>
          
          <div className="p-1 flex items-center justify-center">
            <Image src="/zxport-logo.png" alt="" width={400} height={133} className="w-full h-auto select-none" draggable={false} />
          </div>
        </div>
      </motion.div>

      {/* ========== MAIN CONTENT (above parallax layers) ========== */}
      <div className="relative z-10">

      {/* Header / Global Navigation */}
      <header className="sticky top-0 z-50 bg-[#0b0c10]/90 border-b border-[#1f2833]/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/zxport-logo.png" alt="Z-XPORT" width={160} height={50} className="h-11 w-auto" priority />
          </Link>

          {/* Desktop Navigation */}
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

          {/* Mobile Menu Button */}
          <button className="md:hidden text-white hover:text-[#e31b23]" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown */}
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
          
          {/* Left Text Column */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e31b23]/10 text-[#e31b23] border border-[#e31b23]/20 tracking-wide">
              Enterprise Logistics ERP Platform
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight">
              Global Freight. <span className="text-[#e31b23]">Total Control.</span>
            </h1>
            <p className="text-lg text-[#8f94a6] leading-relaxed max-w-xl">
              Z-XPORT delivers end-to-end supply chain visibility across freight forwarding, warehousing, container tracking and multi-country operations.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/products#get-a-demo" className="px-8 py-3 bg-[#e31b23] text-white font-bold rounded-lg hover:bg-[#ff2d2d] hover:shadow-[#e31b23]/20 hover:shadow-xl transition-all flex items-center gap-2">
                <span>Get a Demo</span>
                <ArrowRight size={16} />
              </Link>
              <Link href="/products" className="px-8 py-3 bg-transparent border border-[#1f2833] text-white hover:bg-white/5 font-bold rounded-lg transition-colors">
                The Technology
              </Link>
            </div>
          </motion.div>

          {/* Right Slideshow Column */}
          <div className="lg:col-span-6 w-full h-[400px] md:h-[450px] relative rounded-2xl overflow-hidden border border-[#1f2833]/80 group shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 w-full h-full"
              >
                <Image
                  src={HERO_SLIDES[slideIndex].image}
                  alt={HERO_SLIDES[slideIndex].title}
                  fill
                  sizes="(max-w-768px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10]/95 via-transparent to-transparent" />
                
                {/* Slide Caption */}
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="text-xs text-[#e31b23] font-mono tracking-widest uppercase">Live Simulation</div>
                  <h3 className="text-lg font-bold text-white mt-1">{HERO_SLIDES[slideIndex].title}</h3>
                  <p className="text-sm text-surface-400 mt-1 max-w-md">{HERO_SLIDES[slideIndex].desc}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slide Indicators */}
            <div className="absolute top-6 right-6 flex gap-1.5">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setSlideIndex(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${i === slideIndex ? 'bg-[#e31b23] w-6' : 'bg-white/20 hover:bg-white/40'}`}
                />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section className="bg-[#0e1017]/75 border-y border-[#1f2833]/40 py-24 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl mx-auto space-y-4"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white">Why Z-XPORT?</h2>
            <p className="text-lg text-[#8f94a6]">
              A production-grade logistics control tower built for global freight forwarding, container tracking, warehouse management, and multi-role operations.
            </p>
          </motion.div>

          {/* Interactive 4-Grid Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-12 text-left">
            {[
              {
                num: '01',
                title: '17-Stage Shipment Workflow',
                desc: 'Track every shipment from order creation through delivery with real-time stage transitions.'
              },
              {
                num: '02',
                title: '10 Role-Based Dashboards',
                desc: 'Dedicated views for admins, operations, warehouse, transport, finance, and customers.'
              },
              {
                num: '03',
                title: 'Multi-Warehouse Management',
                desc: 'Live capacity utilization, inbound/outbound tracking across all your facilities.'
              },
              {
                num: '04',
                title: 'Global Container Tracking',
                desc: 'Monitor vessels, ports, and containers across international shipping lanes in real-time.'
              }
            ].map((f, i) => (
              <motion.div
                key={f.num}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ scale: 1.02, borderColor: '#e31b23' }}
                className="p-6 bg-[#0b0c10] border border-[#1f2833]/80 rounded-xl space-y-4 transition-all duration-300"
              >
                <div className="text-3xl font-black text-[#e31b23] font-mono">{f.num}</div>
                <h3 className="text-lg font-bold text-white">{f.title}</h3>
                <p className="text-sm text-[#8f94a6] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="space-y-12">
          <div className="text-center md:text-left space-y-2">
            <h2 className="text-3xl font-bold text-white">End-to-End Supply Chain Visibility</h2>
            <p className="text-[#8f94a6]">Everything you need to manage global logistics operations from a single platform</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'Real-Time Tracking',
                desc: 'Track shipments across 17 stages with live status updates and automated notifications.'
              },
              {
                title: 'Exception Management',
                desc: 'Proactively identify and resolve delays, damages, and customs issues before they escalate.'
              },
              {
                title: 'Fleet & Dispatch',
                desc: 'Manage vehicles, vessels, and dispatch operations with intelligent route optimization.'
              },
              {
                title: 'Finance & Invoicing',
                desc: 'Automated invoicing, payment tracking, and financial reporting across all operations.'
              }
            ].map((b, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="space-y-3 p-4 border-l-2 border-[#e31b23]/20 hover:border-[#e31b23] transition-colors"
              >
                <h3 className="text-base font-bold text-white">{b.title}</h3>
                <p className="text-sm text-[#8f94a6] leading-relaxed">{b.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="bg-[#0e1017]/80 border-y border-[#1f2833]/40 py-20 backdrop-blur-sm">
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
      <section className="py-24 text-center max-w-4xl mx-auto px-6 space-y-6">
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
      <footer className="border-t border-[#1f2833]/40 bg-[#07080b]/85 py-16 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          
          {/* Newsletter Form */}
          <div className="md:col-span-5 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">Subscribe to Our Newsletter</h4>
            {subscribed ? (
              <div className="text-emerald-400 text-sm">Thank you for subscribing!</div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); if (newsletterEmail) setSubscribed(true); }} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="Enter your email here"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0b0c10] border border-[#1f2833] rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-[#e31b23] text-sm"
                />
                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#8f94a6]">
                  <input type="checkbox" required className="mt-0.5" />
                  <span>Yes, subscribe me to your newsletter.</span>
                </label>
                <button type="submit" className="w-full py-3 bg-[#e31b23] text-white font-bold rounded-lg hover:bg-[#ff2d2d] transition-colors text-sm">
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {/* Spacer */}
          <div className="hidden md:block md:col-span-1" />

          {/* Links */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/products" className="hover:text-[#e31b23] transition-colors">Products</Link></li>
              <li><Link href="/company" className="hover:text-[#e31b23] transition-colors">Company</Link></li>
              <li><Link href="/company#careers" className="hover:text-[#e31b23] transition-colors">Careers</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Mail size={14} className="text-[#e31b23]" /> <span>info@zxport.com</span></li>
              <li className="flex items-center gap-2"><Phone size={14} className="text-[#e31b23]" /> <span>+91 22 4000 1234</span></li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-[#e31b23] mt-0.5" /> 
                <span>Trade Tower, BKC<br />Mumbai, MH 400051</span>
              </li>
            </ul>
            
            {/* Socials */}
            <div className="flex gap-4 pt-2">
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Linkedin size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Twitter size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Facebook size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#e31b23] hover:text-[#e31b23] transition-colors"><Instagram size={16} /></a>
            </div>
          </div>

        </div>

        {/* Legal & Logo in footer */}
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

      </div>{/* end relative z-10 wrapper */}
    </div>
  );
}
