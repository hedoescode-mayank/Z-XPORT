'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronRight, Menu, X, Check, Shield, Cpu, Zap, Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram } from 'lucide-react';
import { clsx } from 'clsx';


export default function ProductsPage() {
  const { isAuthenticated } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModel, setActiveModel] = useState<'core' | 'pro' | 'apex'>('core');
  
  // Form state
  const [demoForm, setDemoForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    model: 'core'
  });
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (demoForm.firstName && demoForm.lastName && demoForm.email) {
      setDemoSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-[#c5c6c7] font-sans selection:bg-[#66fcf1] selection:text-[#0b0c10] overflow-x-hidden">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0b0c10]/90 border-b border-[#1f2833]/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/zxport-logo.png" alt="Z-XPORT" width={160} height={50} className="h-11 w-auto" priority />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide">
            <Link href="/products" className="text-[#66fcf1] hover:text-[#66fcf1] transition-colors">Products</Link>
            <Link href="/company" className="text-[#8f94a6] hover:text-[#66fcf1] transition-colors">Company</Link>
            <Link href="/company#careers" className="text-[#8f94a6] hover:text-[#66fcf1] transition-colors">Careers</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <Link href="/dashboard" className="px-6 py-2.5 bg-[#66fcf1] text-[#0b0c10] font-bold rounded-lg hover:bg-white transition-colors flex items-center gap-1.5 shadow-lg shadow-[#66fcf1]/10 text-sm">
                <span>Go to Dashboard</span>
                <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-bold text-white hover:text-[#66fcf1] transition-colors">
                  Sign In
                </Link>
                <a href="#get-a-demo" className="px-6 py-2.5 bg-transparent border border-[#66fcf1]/30 text-[#66fcf1] hover:border-[#66fcf1] hover:bg-[#66fcf1]/5 font-bold rounded-lg transition-all text-sm">
                  Get a Demo
                </a>
              </>
            )}
          </div>

          <button className="md:hidden text-white hover:text-[#66fcf1]" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0b0c10] border-b border-[#1f2833] px-6 py-8 space-y-4 flex flex-col">
            <Link href="/products" className="text-[#66fcf1] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Products</Link>
            <Link href="/company" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Company</Link>
            <Link href="/company#careers" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Careers</Link>
            <div className="pt-4 border-t border-[#1f2833] flex flex-col gap-3">
              {isAuthenticated ? (
                <Link href="/dashboard" className="w-full text-center py-3 bg-[#66fcf1] text-[#0b0c10] font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="w-full text-center py-3 bg-[#1f2833] text-white font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                    Sign In
                  </Link>
                  <a href="#get-a-demo" className="w-full text-center py-3 border border-[#66fcf1]/40 text-[#66fcf1] font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                    Get a Demo
                  </a>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="py-20 text-center max-w-4xl mx-auto px-6 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-[#66fcf1]">Our Sentinels</span>
          <h1 className="text-4xl md:text-5xl font-black text-white">A Sentinel for Every Need</h1>
          <p className="text-lg text-[#8f94a6] max-w-xl mx-auto">
            We offer three distinct models, ensuring the right level of protection.
          </p>
        </motion.div>
      </section>

      {/* Products Showcase / Tab Navigation */}
      <section className="max-w-7xl mx-auto px-6 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Model Tabs Selection */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-surface-500 mb-6">Select Model</h3>
          {[
            { id: 'core', name: 'Tinsen Core', tag: 'Tracker Nano', desc: 'Keychain tracking key' },
            { id: 'pro', name: 'Tinsen Pro', tag: 'Tracker Card', desc: 'Credit-card slim card' },
            { id: 'apex', name: 'Tinsen Apex', tag: 'Sentinel Hub', desc: 'Rugged biometric hub' }
          ].map(model => (
            <button
              key={model.id}
              onClick={() => setActiveModel(model.id as any)}
              className={clsx(
                "w-full text-left p-5 rounded-xl border transition-all duration-300 flex items-center justify-between",
                activeModel === model.id 
                  ? "bg-[#0e1017] border-[#66fcf1] shadow-lg shadow-[#66fcf1]/5" 
                  : "bg-transparent border-[#1f2833] hover:border-[#8f94a6]/50"
              )}
            >
              <div>
                <h4 className="font-bold text-white text-base">{model.name}</h4>
                <div className="text-xs text-[#66fcf1] font-mono mt-0.5">{model.tag}</div>
                <p className="text-xs text-[#8f94a6] mt-1.5">{model.desc}</p>
              </div>
              <ChevronRight size={18} className={activeModel === model.id ? 'text-[#66fcf1]' : 'text-[#8f94a6]/40'} />
            </button>
          ))}
        </div>

        {/* Specifications Matrix & Content Display */}
        <div className="lg:col-span-8 bg-[#0e1017] border border-[#1f2833]/80 rounded-2xl p-6 md:p-8 min-h-[480px]">
          <AnimatePresence mode="wait">
            {activeModel === 'core' && (
              <motion.div
                key="core"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white">Tinsen Core</h2>
                  <p className="text-sm text-[#66fcf1] font-mono mt-0.5">Ultra-compact and lightweight, designed for a keychain</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#1f2833]">
                  {/* Column 1: Hardware */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">Hardware & Physical Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Dimensions</span> <span className="text-white font-medium">45mm x 30mm x 8mm</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Weight</span> <span className="text-white font-medium">12 grams</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Form Factor</span> <span className="text-white font-medium">Integrated clip</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Connectivity</span> <span className="text-white font-medium">Bluetooth 5.0 LE</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Battery Life</span> <span className="text-white font-medium">30 days standby</span></li>
                      <li className="flex justify-between py-1"><span>Authentication</span> <span className="text-white font-medium">Single-factor Biometric</span></li>
                    </ul>
                  </div>

                  {/* Column 2: System */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">System & Crypto Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Secure Vault</span> <span className="text-white font-medium">128MB</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Credentials</span> <span className="text-white font-medium">Up to 50 credentials</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Two-Factor</span> <span className="text-white font-medium">TOTP & HOTP support</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Protocols</span> <span className="text-white font-medium">WPA3, TLS 1.3</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Operating Range</span> <span className="text-white font-medium">10 meters</span></li>
                      <li className="flex justify-between py-1"><span>Compatibility</span> <span className="text-white font-medium">iOS, Android, Windows</span></li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModel === 'pro' && (
              <motion.div
                key="pro"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white">Tinsen Pro</h2>
                  <p className="text-sm text-[#66fcf1] font-mono mt-0.5">A sleek, credit-card thin device that fits in a wallet</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#1f2833]">
                  {/* Column 1: Hardware */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">Hardware & Physical Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Dimensions</span> <span className="text-white font-medium">85mm x 54mm x 2.8mm</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Weight</span> <span className="text-white font-medium">18 grams</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Form Factor</span> <span className="text-white font-medium">Ultra-thin wallet card</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Connectivity</span> <span className="text-white font-medium">NFC + Bluetooth 5.2</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Battery Life</span> <span className="text-white font-medium">45 days standby</span></li>
                      <li className="flex justify-between py-1"><span>Authentication</span> <span className="text-white font-medium">Dual-factor Biometric</span></li>
                    </ul>
                  </div>

                  {/* Column 2: System */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">System & Crypto Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Secure Vault</span> <span className="text-white font-medium">512MB</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Credentials</span> <span className="text-white font-medium">Up to 200 credentials</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Smart Card Emulation</span> <span className="text-white font-medium">Payment card ready</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Secure Elements</span> <span className="text-white font-medium">Hardware HSM Module</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Operating Range</span> <span className="text-white font-medium">15 meters</span></li>
                      <li className="flex justify-between py-1"><span>Compliance</span> <span className="text-white font-medium">FIDO2, WebAuthn, EAL5+</span></li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {activeModel === 'apex' && (
              <motion.div
                key="apex"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-bold text-white">Tinsen Apex</h2>
                  <p className="text-sm text-[#66fcf1] font-mono mt-0.5">A robust, palm-sized device with an integrated biometric pad</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#1f2833]">
                  {/* Column 1: Hardware */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">Hardware & Physical Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Dimensions</span> <span className="text-white font-medium">95mm x 65mm x 12mm</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Weight</span> <span className="text-white font-medium">85 grams</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Display</span> <span className="text-white font-medium">1.3" OLED Status Screen</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Connectivity</span> <span className="text-white font-medium">Wi-Fi 6, BLE 5.3, USB-C</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Battery Life</span> <span className="text-white font-medium">7 days heavy active</span></li>
                      <li className="flex justify-between py-1"><span>Authentication</span> <span className="text-white font-medium">Iris, Finger, Palm-vein</span></li>
                    </ul>
                  </div>

                  {/* Column 2: System */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase text-[#8f94a6] tracking-wider">System & Crypto Specs</h4>
                    <ul className="space-y-2.5 text-sm">
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Secure Vault</span> <span className="text-white font-medium">2GB Secure Partition</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Credentials</span> <span className="text-white font-medium">Unlimited</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Security VPN</span> <span className="text-white font-medium">Embedded client / firewall</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Enterprise Policy</span> <span className="text-white font-medium">Remote provisioning admin</span></li>
                      <li className="flex justify-between py-1 border-b border-[#1f2833]/50"><span>Compliance</span> <span className="text-white font-medium">FIPS 140-2 Level 3, EAL6+</span></li>
                      <li className="flex justify-between py-1"><span>Integrations</span> <span className="text-white font-medium">Custom REST API Client</span></li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Demo Form Section */}
      <section id="get-a-demo" className="py-24 border-t border-[#1f2833]/40 bg-[#0e1017]">
        <div className="max-w-xl mx-auto px-6">
          <div className="text-center space-y-3 mb-10">
            <h2 className="text-3xl font-bold text-white">Get a Demo</h2>
            <p className="text-sm text-[#8f94a6]">Fill in your details below to schedule a live physical device integration briefing.</p>
          </div>

          {demoSubmitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-8 text-center space-y-4 border border-[#66fcf1]/30"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[#66fcf1] flex items-center justify-center mx-auto text-xl font-bold">✓</div>
              <h3 className="text-lg font-bold text-white">Request Submitted!</h3>
              <p className="text-sm text-[#8f94a6]">We have received your demo request for the <strong>Tinsen {demoForm.model.toUpperCase()}</strong>. Our security specialist will reach out shortly.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleDemoSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">First Name *</label>
                  <input
                    type="text"
                    required
                    value={demoForm.firstName}
                    onChange={(e) => setDemoForm({ ...demoForm, firstName: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={demoForm.lastName}
                    onChange={(e) => setDemoForm({ ...demoForm, lastName: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Email *</label>
                <input
                  type="email"
                  required
                  value={demoForm.email}
                  onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Phone</label>
                <input
                  type="text"
                  value={demoForm.phone}
                  onChange={(e) => setDemoForm({ ...demoForm, phone: e.target.value })}
                  className="form-input"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Select Model</label>
                <select
                  value={demoForm.model}
                  onChange={(e) => setDemoForm({ ...demoForm, model: e.target.value })}
                  className="form-input text-white"
                >
                  <option value="core">Tinsen Core (Tracker Nano)</option>
                  <option value="pro">Tinsen Pro (Tracker Card)</option>
                  <option value="apex">Tinsen Apex (Sentinel Hub)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#66fcf1] text-[#0b0c10] font-black rounded-lg hover:bg-white transition-colors text-sm shadow-lg shadow-[#66fcf1]/5"
              >
                Send
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Global Footer */}
      <footer className="border-t border-[#1f2833]/40 bg-[#07080b] py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
          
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
                  className="w-full px-4 py-3 bg-[#0b0c10] border border-[#1f2833] rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-[#66fcf1] text-sm"
                />
                <label className="flex items-start gap-2.5 cursor-pointer select-none text-xs text-[#8f94a6]">
                  <input type="checkbox" required className="mt-0.5" />
                  <span>Yes, subscribe me to your newsletter.</span>
                </label>
                <button type="submit" className="w-full py-3 bg-[#66fcf1] text-[#0b0c10] font-bold rounded-lg hover:bg-white transition-colors text-sm">
                  Subscribe
                </button>
              </form>
            )}
          </div>

          <div className="hidden md:block md:col-span-1" />

          <div className="md:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/products" className="hover:text-[#66fcf1] transition-colors">Products</Link></li>
              <li><Link href="/company" className="hover:text-[#66fcf1] transition-colors">Company</Link></li>
              <li><Link href="/company#careers" className="hover:text-[#66fcf1] transition-colors">Careers</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2"><Mail size={14} className="text-[#66fcf1]" /> <span>info@mysite.com</span></li>
              <li className="flex items-center gap-2"><Phone size={14} className="text-[#66fcf1]" /> <span>123-456-7890</span></li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-[#66fcf1] mt-0.5" /> 
                <span>500 Terry Francine St.<br />SF, CA 94158</span>
              </li>
            </ul>
            
            <div className="flex gap-4 pt-2">
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#66fcf1] hover:text-[#66fcf1] transition-colors"><Linkedin size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#66fcf1] hover:text-[#66fcf1] transition-colors"><Twitter size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#66fcf1] hover:text-[#66fcf1] transition-colors"><Facebook size={16} /></a>
              <a href="#" className="p-2 bg-[#0b0c10] border border-[#1f2833] rounded-lg hover:border-[#66fcf1] hover:text-[#66fcf1] transition-colors"><Instagram size={16} /></a>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-12 mt-12 border-t border-[#1f2833]/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Accessibility Statement</a>
          </div>
          <p className="text-surface-600">© 2035 by Tri.wi. Powered and secured by Wix</p>
        </div>
      </footer>

    </div>
  );
}
