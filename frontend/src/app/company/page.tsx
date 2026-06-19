'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Globe, Award, Shield, Users, Mail, Phone, MapPin, Linkedin, Twitter, Facebook, Instagram, FileText, Menu, X } from 'lucide-react';


export default function CompanyPage() {
  const { isAuthenticated } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Careers application form
  const [applyForm, setApplyForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: 'engineer',
    cvUrl: '',
    linkedinUrl: '',
    comments: ''
  });
  const [applySubmitted, setApplySubmitted] = useState(false);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyForm.firstName && applyForm.lastName && applyForm.email && applyForm.cvUrl) {
      setApplySubmitted(true);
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
            <Link href="/products" className="text-[#8f94a6] hover:text-[#66fcf1] transition-colors">Products</Link>
            <Link href="/company" className="text-[#66fcf1] hover:text-[#66fcf1] transition-colors">Company</Link>
            <Link href="#careers" className="text-[#8f94a6] hover:text-[#66fcf1] transition-colors">Careers</Link>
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
                <Link href="/products#get-a-demo" className="px-6 py-2.5 bg-transparent border border-[#66fcf1]/30 text-[#66fcf1] hover:border-[#66fcf1] hover:bg-[#66fcf1]/5 font-bold rounded-lg transition-all text-sm">
                  Get a Demo
                </Link>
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
            <Link href="/products" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Products</Link>
            <Link href="/company" className="text-[#66fcf1] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Company</Link>
            <Link href="#careers" className="text-[#8f94a6] text-lg font-semibold" onClick={() => setMobileMenuOpen(false)}>Careers</Link>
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
                  <Link href="/products#get-a-demo" className="w-full text-center py-3 border border-[#66fcf1]/40 text-[#66fcf1] font-bold rounded-lg" onClick={() => setMobileMenuOpen(false)}>
                    Get a Demo
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="py-24 text-center max-w-4xl mx-auto px-6 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <span className="text-xs font-mono uppercase tracking-widest text-[#66fcf1]">Our Mission</span>
          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
            Rebuilding Digital Trust in the Real World
          </h1>
          <p className="text-lg text-[#8f94a6] max-w-xl mx-auto">
            Our mission is to give every person and organization the power to control their digital sovereignty.
          </p>
        </motion.div>
      </section>

      {/* Mission Details Section */}
      <section className="bg-[#0e1017] border-y border-[#1f2833]/40 py-24">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight">A Return to Common Sense</h2>
            <div className="text-xs text-[#66fcf1] font-mono tracking-widest uppercase mt-2">Established 2035</div>
          </div>
          <div className="md:col-span-7 space-y-6 text-sm text-[#8f94a6] leading-relaxed">
            <p className="text-base text-white font-medium">
              As security engineers, we watched people lose faith in the digital world. We founded Tri.wi to restore security.
            </p>
            <p>
              In a digital ecosystem where security is frequently compromised, we believe the ultimate trust lies in physical token validation. We specialize in building reliable, military-grade hardware key endpoints that integrate directly with enterprise dashboards, guaranteeing authentic consent and preventing remote host hijackings.
            </p>
            <p>
              From our origin as a small cryptography lab, Tri.wi has grown to safeguard key transportation fleets, international warehouse terminals, and critical document flows globally. We empower companies to establish robust physical locks on their digital identities.
            </p>
          </div>
        </div>
      </section>

      {/* Team Section (Architects of Trust) */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-white">The Architects of Trust</h2>
          <p className="text-sm text-[#8f94a6]">Meet the team dedicated to building a more reliable and secure future</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'Alex Chen', role: 'Founder & CEO', desc: 'A leading cryptographer focused on creating human-centered, secure systems for real-world use.' },
            { name: 'Jordan Riley', role: 'Head of Engineering', desc: 'A hardware visionary with a background in designing durable, reliable consumer electronics.' },
            { name: 'Kai Sato', role: 'Chief Scientist', desc: 'A specialist in embedded AI and privacy-preserving algorithms, the mind behind innovative AI.' },
            { name: 'Taylor Morgan', role: 'Head of Operations', desc: 'An expert in secure supply chain logistics, ensuring the integrity of every Tinsen from its creation to your hand.' }
          ].map((member, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="p-6 bg-[#0e1017] border border-[#1f2833]/80 rounded-xl space-y-3"
            >
              <div className="w-12 h-12 rounded-lg bg-[#66fcf1]/10 text-[#66fcf1] flex items-center justify-center font-bold text-lg">
                {member.name[0]}
              </div>
              <div>
                <h4 className="font-bold text-white text-base">{member.name}</h4>
                <div className="text-xs text-[#66fcf1] font-mono mt-0.5">{member.role}</div>
              </div>
              <p className="text-xs text-[#8f94a6] leading-relaxed pt-2">{member.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Careers Section */}
      <section id="careers" className="py-24 border-t border-[#1f2833]/40 bg-[#0e1017]">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-white">Join Our Mission</h2>
            <p className="text-sm text-[#8f94a6]">We\'re seeking passionate problem-solvers to help build the future of digital trust.</p>
          </div>

          {/* Careers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {[
              {
                role: 'Open Role 4: Senior Industrial Designer',
                desc: 'You will be at the forefront of hardware design, creating intuitive interfaces and secure physical architectures. This role demands a blend of aesthetic vision and technical expertise to craft products that users trust and love. You\'ll collaborate with a team of forward-thinkers to redefine the boundaries of secure hardware.'
              },
              {
                role: 'Open Role 3: Cryptographic Protocol Analyst',
                desc: 'You will be responsible for researching, validating, and implementing the next-generation cryptographic protocols that keep our users safe from future threats. This role is critical to our commitment to a post-quantum architecture and requires a deep understanding of theoretical and applied cryptography.'
              },
              {
                role: 'Open Role 2: Lead Product Designer (Hardware)',
                desc: 'This is a role for someone obsessed with how things feel, function, and endure. You will lead the industrial design of future Tinsen products, from material selection and ergonomics to the subtle details that create a premium, trustworthy user experience.'
              },
              {
                role: 'Open Role 1: Embedded Systems Engineer',
                desc: 'You\'ll be working at the core of the Tinsen, writing secure, low-level firmware that powers our device. This role involves deep collaboration with our hardware and cryptography teams to build efficient, resilient code that forms the bedrock of our product\'s trust.'
              }
            ].map((job, idx) => (
              <div key={idx} className="p-6 bg-[#0b0c10] border border-[#1f2833] rounded-xl space-y-3">
                <h4 className="font-bold text-white text-base">{job.role}</h4>
                <p className="text-xs text-[#8f94a6] leading-relaxed">{job.desc}</p>
              </div>
            ))}
          </div>

          {/* Application Form */}
          <div className="max-w-xl mx-auto pt-16 border-t border-[#1f2833]/60">
            <div className="text-center space-y-3 mb-10">
              <h3 className="text-xl font-bold text-white">Apply Now</h3>
              <p className="text-xs text-[#8f94a6]">Submit your application to join our cryptography and hardware development team.</p>
            </div>

            {applySubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-8 text-center space-y-4 border border-[#66fcf1]/30 bg-[#0b0c10]"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[#66fcf1] flex items-center justify-center mx-auto text-xl font-bold">✓</div>
                <h3 className="text-lg font-bold text-white">Application Received!</h3>
                <p className="text-sm text-[#8f94a6]">Thank you, <strong>{applyForm.firstName}</strong>. We have received your application. Our talent team will review your profile and contact you soon.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">First Name *</label>
                    <input
                      type="text"
                      required
                      value={applyForm.firstName}
                      onChange={(e) => setApplyForm({ ...applyForm, firstName: e.target.value })}
                      className="form-input bg-[#0b0c10]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={applyForm.lastName}
                      onChange={(e) => setApplyForm({ ...applyForm, lastName: e.target.value })}
                      className="form-input bg-[#0b0c10]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Email *</label>
                  <input
                    type="email"
                    required
                    value={applyForm.email}
                    onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                    className="form-input bg-[#0b0c10]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Phone</label>
                  <input
                    type="text"
                    value={applyForm.phone}
                    onChange={(e) => setApplyForm({ ...applyForm, phone: e.target.value })}
                    className="form-input bg-[#0b0c10]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Position Applied *</label>
                  <select
                    value={applyForm.position}
                    onChange={(e) => setApplyForm({ ...applyForm, position: e.target.value })}
                    className="form-input bg-[#0b0c10] text-white"
                  >
                    <option value="designer-sr">Senior Industrial Designer</option>
                    <option value="analyst">Cryptographic Protocol Analyst</option>
                    <option value="designer-lead">Lead Product Designer (Hardware)</option>
                    <option value="engineer">Embedded Systems Engineer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Resume / CV Link *</label>
                  <div className="relative">
                    <FileText size={16} className="absolute left-3.5 top-3.5 text-surface-500" />
                    <input
                      type="url"
                      required
                      placeholder="https://example.com/resume.pdf"
                      value={applyForm.cvUrl}
                      onChange={(e) => setApplyForm({ ...applyForm, cvUrl: e.target.value })}
                      className="form-input bg-[#0b0c10] pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">LinkedIn Profile URL</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={applyForm.linkedinUrl}
                    onChange={(e) => setApplyForm({ ...applyForm, linkedinUrl: e.target.value })}
                    className="form-input bg-[#0b0c10]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8f94a6] mb-1.5 font-semibold">Additional Comments</label>
                  <textarea
                    rows={4}
                    value={applyForm.comments}
                    onChange={(e) => setApplyForm({ ...applyForm, comments: e.target.value })}
                    className="form-input bg-[#0b0c10] text-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#66fcf1] text-[#0b0c10] font-black rounded-lg hover:bg-white transition-colors text-sm shadow-lg shadow-[#66fcf1]/5"
                >
                  Apply
                </button>
              </form>
            )}
          </div>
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
