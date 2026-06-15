/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Building2, Users, Calendar, ShieldCheck, ArrowRight, AlertCircle, ShieldAlert, CheckCircle2,
  TrendingUp, Activity, MessageSquare, Flame, Laptop, Award, Send, MapPin, 
  Sparkles, Check, Database, Lock, Sun, Moon, Minimize2, Maximize2, ArrowUp
} from 'lucide-react';
import { motion } from 'motion/react';
import { ClinicWaitlistLead } from '../types';

interface PresentationViewProps {
  onEnterDemo: () => void;
  onAddWaitlistLead: (lead: Omit<ClinicWaitlistLead, 'id' | 'submittedAt' | 'status'>) => void;
  onRegisterOrCountEmail: (email: string) => { existing: boolean; lead: ClinicWaitlistLead };
  onUpdateWaitlistLead: (id: string, updates: Partial<ClinicWaitlistLead>) => void;
  registeredLeadsCount: number;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export default function PresentationView({ 
  onEnterDemo, 
  onAddWaitlistLead, 
  onRegisterOrCountEmail,
  onUpdateWaitlistLead,
  registeredLeadsCount,
  theme = 'dark',
  toggleTheme
}: PresentationViewProps) {
  // Slide Navigation state
  const [currentSlide, setCurrentSlide] = useState(0);
  const [presentationMode, setPresentationMode] = useState<'deck' | 'scroll'>('scroll');
  const [isControlsMinimized, setIsControlsMinimized] = useState(true);
  const totalSlides = 11;

  const sectionReveal = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' } }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } }
  };

  const staggerContainer = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } }
  };

  const slidesInfo = [
    { id: 0, title: "Saudi CRM Opportunity" }, 
    { id: 1, title: "The Leakage Pain Point" },
    { id: 2, title: "Why Now (Vision 2030)" }, 
    { id: 3, title: "Lead-to-Booking Wedge" },
    { id: 4, title: "Saudi Clinical TAM" }, 
    { id: 5, title: "Product Features" },
    { id: 6, title: "Moats & Barriers" }, 
    { id: 7, title: "Local Payment Gateways" }, 
    { id: 8, title: "14-Month Roadmap" },
    { id: 9, title: "Regulatory Glossary" }, 
    { id: 10, title: "Join Waitlist" }
  ];

  // Navigation via cursor/arrow keys
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If typing in inputs, don't change slide!
      const activeEl = document.activeElement;
      if (activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.tagName === 'SELECT' || 
        activeEl.getAttribute('contenteditable') === 'true'
      )) {
        return;
      }

      let direction = 0;
      if (e.key === 'ArrowRight' || e.key === 'Right' || e.key === 'ArrowDown' || e.key === 'Down') {
        direction = 1;
      } else if (e.key === 'ArrowLeft' || e.key === 'Left' || e.key === 'ArrowUp' || e.key === 'Up') {
        direction = -1;
      }

      if (direction !== 0) {
        e.preventDefault();
        setCurrentSlide(prev => {
          const next = Math.max(0, Math.min(prev + direction, totalSlides - 1));
          const targetId = next === 10 ? "waitlist-section" : `slide-sec-${next}`;
          setTimeout(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 50);
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync scroll position to update currentSlide indicator when scrolling normally
  React.useEffect(() => {
    if (presentationMode !== 'scroll') return;

    const observerOptions = {
      root: null,
      rootMargin: '-40% 0px -40% 0px', // Detect element near the center 40% range of the screen
      threshold: 0.05
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id === 'waitlist-section') {
            setCurrentSlide(9);
          } else if (id.startsWith('slide-sec-')) {
            const slideId = parseInt(id.replace('slide-sec-', ''), 10);
            if (!isNaN(slideId)) {
              setCurrentSlide(slideId);
            }
          }
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    // Dynamic checks to make sure element is fully mounted and exists
    const elementsToObserve: HTMLElement[] = [];
    for (let i = 0; i < slidesInfo.length - 1; i++) {
      const el = document.getElementById(`slide-sec-${i}`);
      if (el) elementsToObserve.push(el);
    }
    const waitlistEl = document.getElementById('waitlist-section');
    if (waitlistEl) elementsToObserve.push(waitlistEl);

    elementsToObserve.forEach(el => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [presentationMode]);

  const handleGoToWaitlist = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentSlide(9);
    setTimeout(() => {
      document.getElementById('waitlist-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  // Form state
  const [clinicName, setClinicName] = useState('');
  const [contactName, setContactName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [city, setCity] = useState('Riyadh');
  const [practitionersCount, setPractitionersCount] = useState(5);
  const [adChannels, setAdChannels] = useState<string[]>([]);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [ticketNumber, setTicketNumber] = useState(0);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [foundLead, setFoundLead] = useState<ClinicWaitlistLead | null>(null);
  const [showDetailsForm, setShowDetailsForm] = useState(false);
  const [detailClinicName, setDetailClinicName] = useState('');
  const [detailName, setDetailName] = useState('');
  const [detailPhone, setDetailPhone] = useState('');
  const handleLaunchClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setEmailInput('');
    setFoundLead(null);
    setShowDetailsForm(false);
    setShowEmailModal(true);
  };
  const submitEmail = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const email = (emailInput || '').trim();
    if (!email || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }

    const res = onRegisterOrCountEmail(email);
    if (res.existing) {
      setFoundLead(res.lead);
      setDetailClinicName(res.lead.clinicName || '');
      setDetailName(res.lead.contactName || '');
      setDetailPhone(res.lead.phone || '');
      setShowDetailsForm(true);
    } else {
      // New lead created, close modal and proceed to demo
      setShowEmailModal(false);
      onEnterDemo();
    }
  };

  const submitDetailsAndEnter = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!foundLead) return;
    if (!detailClinicName || !detailName || !detailPhone) {
      alert('Please provide your clinic name, your name, and phone.');
      return;
    }

    onUpdateWaitlistLead(foundLead.id, {
      clinicName: detailClinicName,
      contactName: detailName,
      phone: detailPhone,
      status: 'Contacted'
    });
    setShowEmailModal(false);
    onEnterDemo();
  };

  const channelsList = ['Meta Ads', 'Google Ads', 'TikTok Ads', 'Snapchat Ads', 'SEO & Organic'];

  const handleChannelToggle = (ch: string) => {
    if (adChannels.includes(ch)) {
      setAdChannels(adChannels.filter(item => item !== ch));
    } else {
      setAdChannels([...adChannels, ch]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicName || !contactName || !whatsapp) {
      alert('Please fill out all required fields.');
      return;
    }

    onAddWaitlistLead({
      clinicName,
      contactName,
      whatsapp,
      city,
      practitionersCount: Number(practitionersCount),
      adChannels,
      acquisitionType: 'Direct Pitch'
    });

    const rndTicket = Math.floor(Math.random() * 80) + 120 + registeredLeadsCount;
    setTicketNumber(rndTicket);
    setSubmitSuccess(true);

    // Reset fields
    setClinicName('');
    setContactName('');
    setWhatsapp('');
    setAdChannels([]);
  };

  return (
    <div id="presentation-root" className={`min-h-screen font-sans selection:bg-emerald-500 transition-colors duration-200 ${
      theme === 'dark' 
        ? 'bg-slate-950 text-slate-100 selection:text-slate-950' 
        : 'bg-slate-50 text-slate-900 selection:text-white'
    }`}>
      {/* Email capture modal for Launch flow */}
      {showEmailModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md p-6 bg-slate-900 border border-slate-800 rounded-xl">
            {!showDetailsForm ? (
              <form onSubmit={submitEmail} className="flex flex-col gap-4">
                <h3 className="text-xl font-bold">Quick before you try the demo</h3>
                <p className="text-sm text-slate-400">Enter your email to join the waitlist and launch the interactive demo.</p>
                <input
                  autoFocus
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button type="button" onClick={() => setShowEmailModal(false)} className="px-4 py-2 rounded bg-slate-700/60">Cancel</button>
                  <button type="submit" className="px-4 py-2 rounded bg-emerald-500 text-slate-900 font-semibold">Continue</button>
                </div>
              </form>
            ) : (
              <form onSubmit={submitDetailsAndEnter} className="flex flex-col gap-4">
                <h3 className="text-xl font-bold">Welcome Back!</h3>
                <p className="text-sm text-slate-400">We found your email. Please confirm your clinic name, your name, and phone to complete your waitlist profile.</p>
                <input value={detailClinicName} onChange={(e) => setDetailClinicName(e.target.value)} placeholder="Clinic / Specialty" className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none" />
                <input value={detailName} onChange={(e) => setDetailName(e.target.value)} placeholder="Your name" className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none" />
                <input value={detailPhone} onChange={(e) => setDetailPhone(e.target.value)} placeholder="Phone (WhatsApp)" className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none" />
                <div className="flex items-center justify-end gap-2">
                  <button type="button" onClick={() => setShowEmailModal(false)} className="px-4 py-2 rounded bg-slate-700/60">Skip</button>
                  <button type="submit" className="px-4 py-2 rounded bg-emerald-500 text-slate-900 font-semibold">Save & Launch Demo</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      
      {/* Top Sticky Header */}
      <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-200 ${
        theme === 'dark' 
          ? 'bg-slate-950/80 border-slate-800' 
          : 'bg-white/80 border-slate-200 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => {
                setCurrentSlide(0);
                setTimeout(() => {
                  document.getElementById('slide-sec-0')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 50);
              }}
              className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 font-display hover:opacity-80 transition-opacity cursor-pointer text-left"
            >
              Clinic<span className="text-white">Flow</span>
            </button>
            <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono font-medium">
              Saudi Growth OS
            </span>
          </div>

          <div className="flex items-center gap-4">
            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                role="switch"
                aria-checked={theme === 'dark'}
                aria-label={theme === 'dark' ? 'Dark theme enabled. Switch to light theme.' : 'Light theme enabled. Switch to dark theme.'}
                title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  theme === 'dark' 
                    ? 'bg-slate-900 border-slate-800 text-slate-350 hover:text-emerald-400 hover:border-slate-700' 
                    : 'bg-white border-slate-200 text-slate-700 hover:text-teal-600 hover:border-slate-300'
                }`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
                    <span className="text-xs font-semibold hidden md:inline">Light Theme</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-teal-600" />
                    <span className="text-xs font-semibold hidden md:inline">Dark Theme</span>
                  </>
                )}
              </button>
            )}

            <a 
              href="#waitlist-section" 
              onClick={handleGoToWaitlist}
              className="hidden md:inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Join Waitlist
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section Container */}
      {(presentationMode === 'scroll' || currentSlide === 0) && (
        <motion.section
          id="slide-sec-0"
          variants={sectionReveal}
          initial="hidden"
          animate="visible"
          className="relative overflow-hidden py-24 md:py-32 border-b border-slate-900 bg-[linear-gradient(to_bottom,rgba(16,185,129,0.03),transparent)]"
        >
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <motion.div className="max-w-4xl mx-auto px-4 text-center relative z-10" variants={staggerContainer}>
          <motion.span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 rounded-full mb-8 font-mono" variants={fadeInUp}>
            <Sparkles className="w-3.5 h-3.5" /> Customer Acquisition Platform for Clinics
          </motion.span>
          
          <motion.h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 font-display leading-[1.12]" variants={fadeInUp}>
            Turn social media attention into <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">booked clinic appointments</span>.
          </motion.h1>
          
          <motion.p className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-light leading-relaxed" variants={fadeInUp}>
            ClinicFlow helps doctors, nurses, receptionists, and accounts teams capture leads from social networks, follow up on WhatsApp, schedule visits, and sync the result into the CRM the clinic already uses.
          </motion.p>

          <motion.div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16" variants={fadeInUp}>
            <a
              href="#waitlist-section"
              onClick={handleGoToWaitlist}
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 font-medium rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Secure Clinic Priority Slot
            </a>
          </motion.div>

          {/* Quick Traction Stats Grid */}
          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-slate-900" variants={fadeInUp}>
            <div className="p-6 bg-slate-900/40 rounded-2xl border border-slate-900 text-center">
              <div className="text-3xl font-extrabold text-white font-display">24/7</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">Social Lead Capture</div>
            </div>
            <div className="p-6 bg-slate-900/40 rounded-2xl border border-slate-900 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">Modular</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">Enable Only What You Need</div>
            </div>
            <div className="p-6 bg-slate-900/40 rounded-2xl border border-slate-900 text-center">
              <div className="text-3xl font-extrabold text-white font-display">CRM</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">Sync With Existing Systems</div>
            </div>
          </motion.div>
        </motion.div>
      </motion.section>
      )}

      {/* The Problem Section */}
      {(presentationMode === 'scroll' || currentSlide === 1) && (
        <motion.section
          id="slide-sec-1"
          className="py-20 bg-slate-900/30 border-b border-slate-900"
          variants={sectionReveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
        >
        <motion.div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" variants={staggerContainer}>
          <motion.div className="max-w-3xl mx-auto text-center mb-16" variants={fadeInUp}>
            <span className="text-xs font-semibold tracking-wider text-rose-400 uppercase bg-rose-500/10 border border-rose-400/20 px-3 py-1 rounded-full font-mono">
              THE PAIN
            </span>
            <motion.h2 className="text-3xl sm:text-4xl font-extrabold mt-4 mb-6 font-display text-white" variants={fadeInUp}>
              Clinics pay for ads. Then leak the leads.
            </motion.h2>
            <motion.p className="text-slate-300 font-light leading-relaxed text-base sm:text-lg" variants={fadeInUp}>
              A typical private specialist clinic in Saudi Arabia spends <span className="text-white font-semibold">SAR 30,000 to SAR 80,000 monthly</span> on Meta, Tiktok, and Snapchat campaigns.
              The leads pour in over weekends and late nights, but operational friction kills them immediately.
            </motion.p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-8 bg-slate-900/60 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all">
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 mb-6">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-white font-display">40%</div>
              <h3 className="text-sm font-semibold text-slate-200 mt-2 mb-3">Calls & Texts Missed</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Medical receptionists work strict 9-9 shifts. Patient inquiries dropping late at night go unanswered, freezing the lead.
              </p>
            </div>

            <div className="p-8 bg-slate-900/60 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-6">
                <Flame className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-white font-display">8 mins</div>
              <h3 className="text-sm font-semibold text-slate-200 mt-2 mb-3">Average Response Delay</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                A potential patient inquiring about orthodontic or derm procedures cools down within 5 minutes. They book with who answers first.
              </p>
            </div>

            <div className="p-8 bg-slate-900/60 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 mb-6 font-bold">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-white font-display">60%</div>
              <h3 className="text-sm font-semibold text-slate-200 mt-2 mb-3">Paid Leads Leaked</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Out of every 100 paid ad leads from Google/Meta, only 40 find their way into a booked seat. The rest expire in forgotten spreadsheets.
              </p>
            </div>

            <div className="p-8 bg-slate-900/70 rounded-2xl border border-yellow-500/10 bg-yellow-500/[0.01] hover:border-yellow-500/20 transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 px-2.5 py-1 text-[8px] tracking-wider uppercase bg-amber-500/20 text-amber-400 border-l border-b border-amber-500/20 font-mono font-medium rounded-bl">
                Est. Waste
              </div>
              <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center text-yellow-400 mb-6">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div className="text-3xl font-bold text-white font-display">SAR 50K+</div>
              <h3 className="text-sm font-semibold text-slate-200 mt-2 mb-3">Wasted Advertising</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                A massive monthly drain of cash that produces no clinic bookings, leaving medical practices stuck in aggressive pricing warfare.
              </p>
            </div>
          </div>
        </motion.div>
      </motion.section>
      )}

      {/* Three Forces Convergence */}
      {(presentationMode === 'scroll' || currentSlide === 2) && (
        <section id="slide-sec-2" className="py-20 border-b border-slate-900 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              THE WHY NOW
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 font-display text-white">
              Three forces converging at the exact same time.
            </h2>
            <p className="text-slate-400 font-light mt-3">
              This window opened in 2024 and will close as foreign and domestic players adapt. The next 18 months determine who owns the Saudi clinic SaaS space.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-3xl relative">
              <span className="absolute top-6 right-6 text-3xl opacity-20">🇸🇦</span>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-display mb-3">AI is outstanding in Arabic</h3>
              <p className="text-sm text-slate-400 leading-relaxed font-light">
                Arabic LLMs can now easily handle receptionist workflows in localized Arabic (Najdi, Hijazi dialects) at 5% of the cost. The technology matured to be production-ready.
              </p>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-3xl relative">
              <span className="absolute top-6 right-6 text-2xl text-slate-600 font-mono">2030</span>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-display mb-3">Healthcare Privatization Exploding</h3>
              <p className="text-sm text-slate-400 leading-relaxed font-light">
                Vision 2030 targets private healthcare to grow to 35% of total spend. New clinics are opening, but face fierce competition. Efficiency is their survival mechanism.
              </p>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-3xl relative">
              <span className="absolute top-6 right-6 text-3xl opacity-90 z-10">🔒</span>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-6">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white font-display mb-3">Strict PDPL Data Enforcement</h3>
              <p className="text-sm text-slate-400 leading-relaxed font-light">
                The Saudi Personal Data Protection Law (PDPL) requires patient data to stay inside the Kingdom. Local clinics must upgrade legacy systems to compliant stacks.
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* The Wedge / One Workflow */}
      {(presentationMode === 'scroll' || currentSlide === 3) && (
        <section id="slide-sec-3" className="py-20 bg-slate-950 border-b border-slate-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              THE WEDGE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 mb-4 font-display text-white">
              One workflow we win on first: Lead-to-Booking.
            </h2>
            <p className="text-slate-400 font-light text-sm sm:text-base">
              We do not sell a complex suite of 50 features. We solve the urgent, highest-ROI, most painful problem: capturing and securing the booking.
            </p>
          </div>

          {/* Workflow steps diagram */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            
            {/* Step 1 */}
            <div className="p-6 bg-slate-900/30 rounded-2xl border border-slate-900 relative">
              <span className="text-xs font-mono text-emerald-400">#01</span>
              <h4 className="text-base font-semibold text-white mt-2 mb-1.5 font-display">Ad Click</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Potential patient clicks an ad on Instagram, TikTok, or Google Search.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 bg-slate-900/40 rounded-2xl border border-slate-800/80 relative">
              <div className="absolute -top-3 left-6 px-2 py-0.5 text-[9px] uppercase tracking-wider bg-emerald-500 text-slate-950 font-mono font-bold rounded-full">
                AI Agent Active
              </div>
              <span className="text-xs font-mono text-emerald-400">#02</span>
              <h4 className="text-base font-semibold text-white mt-2 mb-1.5 font-display">AI Dialog Initiated</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Arabic-speaking AI assistant opens WhatsApp within 3 seconds, greeting the lead politely.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 bg-slate-900/30 rounded-2xl border border-slate-900 relative">
              <span className="text-xs font-mono text-emerald-400">#03</span>
              <h4 className="text-base font-semibold text-white mt-2 mb-1.5 font-display">Qualification</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Assistant asks about medical issue (symptoms, history), insurance network, and preferred doctor.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 bg-slate-900/30 rounded-2xl border border-slate-900 relative">
              <span className="text-xs font-mono text-emerald-400">#04</span>
              <h4 className="text-base font-semibold text-white mt-2 mb-1.5 font-display">Secured Booking</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                AI checks the clinic scheduler live, locks in the preferred time slot, and transmits intake forms.
              </p>
            </div>

          </div>

          <div className="mt-10 p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 text-center text-sm">
            <span className="font-bold text-emerald-400 uppercase font-mono tracking-wider text-xs block mb-1">Clinic Math:</span>
            "If a clinic acquires a lead for SAR 50, and AI triples lead-to-booking conversions, the software pays for itself on day one."
          </div>
        </div>
      </section>
      )}

      {/* Market Opportunity */}
      {(presentationMode === 'scroll' || currentSlide === 4) && (
        <section id="slide-sec-4" className="py-20 bg-slate-900/20 border-b border-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              MARKET POTENTIAL
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 font-display text-white">
              A bottom-up view of the Saudi clinic market.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl text-center">
              <div className="text-xs text-slate-400 uppercase font-mono tracking-wider mb-2">Total Addressable Market (TAM)</div>
              <div className="text-4xl font-extrabold text-white font-display">~6,500</div>
              <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                Private clinics currently licensed in Saudi Arabia across dental, derma, skin care, and localized surgical sectors.
              </p>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl text-center">
              <div className="text-xs text-slate-400 uppercase font-mono tracking-wider mb-2">Serviceable Addressable Market (SAM)</div>
              <div className="text-4xl font-extrabold text-white font-display">~2,000</div>
              <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                Active clinics actively spending capital on monthly digital campaigns (Facebook, Snapchat, TikTok) who experience lead leakage.
              </p>
            </div>

            <div className="p-8 bg-slate-900/45 border border-emerald-500/10 rounded-2xl text-center relative overflow-hidden">
              <span className="absolute top-2 right-2 px-2 py-0.5 text-[8px] uppercase tracking-wider bg-emerald-400/20 text-emerald-300 font-mono rounded">
                SOM (3 YRS)
              </span>
              <div className="text-xs text-slate-400 uppercase font-mono tracking-wider mb-2">Serviceable Obtainable Market</div>
              <div className="text-4xl font-extrabold text-emerald-400 font-display">200</div>
              <p className="text-xs text-slate-300 mt-3 font-light leading-relaxed">
                Extremely realistic target of booking 200 clinics (approx 10% of active SAM) on the Growth OS platform in 36 months.
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Featured Growth OS Capabilities */}
      {(presentationMode === 'scroll' || currentSlide === 5) && (
        <section id="slide-sec-5" className="py-20 bg-slate-950 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              THE PRODUCT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 mb-4 font-display text-white">
              A focused growth OS, built Saudi-first.
            </h2>
            <p className="text-slate-400 font-light text-sm sm:text-base">
              Simplifying the clinic reception overhead. Built natively to respect local compliance policies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl flex gap-6">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white font-display mb-2">Arabic AI WhatsApp Agent</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  24/7 client qualifying agent answering inquiries, sharing pricing guides, confirming insurance coverage levels, and saving reservations instantly. Matches Hijazi, Najdi, and professional Arabic dialects.
                </p>
              </div>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl flex gap-6">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white font-display mb-2">Smart Real-Time Scheduling</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  A high-availability schedule manager resolving practitioner overlaps. Integrates with WhatsApp to auto-fill missed slots and trigger SMS/WhatsApp instructions.
                </p>
              </div>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl flex gap-6">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white font-display mb-2">Lead Funnel Tracking</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  Attribution modeling identifying which specific ad campaigns (WhatsApp vs Instagram vs Snapchat) generate actual clinic checkouts, protecting marketing return on investment.
                </p>
              </div>
            </div>

            <div className="p-8 bg-slate-900/40 border border-slate-900 rounded-2xl flex gap-6">
              <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white font-display mb-2">PDPL-Native Consent Forms</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  Digital consent verification and health intake questionnaires hosted secure inside KSA boundaries. Built with absolute compliance with SDAIA regulations. Keep peace of mind locked-in.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Four Edges */}
      {(presentationMode === 'scroll' || currentSlide === 6) && (
        <section id="slide-sec-6" className="py-20 bg-slate-900/20 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              COMPETITIVE MOAT
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 font-display text-white">
              Four edges that compound. Foreign SaaS can&apos;t copy this stack.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
              <span className="text-xs font-mono text-emerald-400">01</span>
              <h4 className="text-base font-bold text-white mt-3 mb-1.5 font-display">Operator DNA</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                We have worked directly inside KSA medical practices. We understand exactly where appointments fail and leakage occurs.
              </p>
            </div>

            <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
              <span className="text-xs font-mono text-emerald-400">02</span>
              <h4 className="text-base font-bold text-white mt-3 mb-1.5 font-display">Founder-Built</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Senior engineering founders coding the core engine directly. No heavy outsourcing, no massive agency overhead burn.
              </p>
            </div>

            <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
              <span className="text-xs font-mono text-emerald-400">03</span>
              <h4 className="text-base font-bold text-white mt-3 mb-1.5 font-display">KSA Local Distribution</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Direct relationships with key private practitioners and directors in Riyadh, Jeddah, and the Eastern Province.
              </p>
            </div>

            <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
              <span className="text-xs font-mono text-emerald-400">04</span>
              <h4 className="text-base font-bold text-white mt-3 mb-1.5 font-display">Compliance-First</h4>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Engineered with local regulatory baselines (SDAIA PDPL, SAMA bank guidelines) built directly into the system database schemas.
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Integrations (Payments, Socials, CRMs) Support */}
      {(presentationMode === 'scroll' || currentSlide === 7) && (
        <section id="slide-sec-7" className="py-20 bg-slate-950 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Row 1: Payments */}
          <div>
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
                PAYMENTS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-4 font-display text-white">
                Supporting Saudi Payment Gateways (SAMA & Mada)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">1. Moyasar</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-1 uppercase">Developer-First gateway</div>
                <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                  RESTful APIs, sandboxes, modern SDKs. Compatible with Mada, Apple Pay.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">2. PayTabs</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-1 uppercase">Marketplaces & Splits</div>
                <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                  Strength in multi-vendor marketplace splits, invoice payments. Fully SAMA level 1 compliant.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">3. Tap Payments</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-1 uppercase">Regional GCC scale</div>
                <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                  Unified checkout for expansion across KSA, UAE, and GCC regions. SAMA licensed.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">4. HyperPay</div>
                <div className="text-[10px] text-emerald-400 font-mono mt-1 uppercase">Enterprise compliance</div>
                <p className="text-xs text-slate-400 mt-3 font-light leading-relaxed">
                  Fast processing, custom billing integrations, SAMA/PCI-DSS certified.
                </p>
              </div>
            </div>
          </div>

          {/* Row 2: Social Channels */}
          <div>
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-semibold tracking-wider text-sky-400 uppercase bg-sky-500/10 border border-sky-400/20 px-3 py-1 rounded-full font-mono">
                SOCIAL MEDIA
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-4 font-display text-white">
                Direct Social & Chat Sync (Interactive Demo Channels)
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">WhatsApp</div>
                <div className="text-[9px] text-emerald-400 font-mono uppercase mt-0.5">Two-way chat</div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">Instagram</div>
                <div className="text-[9px] text-sky-400 font-mono uppercase mt-0.5">Direct Ads sync</div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">Snapchat</div>
                <div className="text-[9px] text-amber-400 font-mono uppercase mt-0.5">Pixel tracking</div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">TikTok</div>
                <div className="text-[9px] text-rose-400 font-mono uppercase mt-0.5">Lead forms</div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">Facebook</div>
                <div className="text-[9px] text-blue-400 font-mono uppercase mt-0.5">Messenger bot</div>
              </div>
              <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-xl text-center">
                <div className="font-bold text-white text-sm font-display">X (Twitter)</div>
                <div className="text-[9px] text-slate-400 font-mono uppercase mt-0.5">DM responder</div>
              </div>
            </div>
          </div>

          {/* Row 3: Saudi Clinic CRMs */}
          <div>
            <div className="max-w-3xl mb-8">
              <span className="text-xs font-semibold tracking-wider text-purple-400 uppercase bg-purple-500/10 border border-purple-400/20 px-3 py-1 rounded-full font-mono">
                CRM INTEGRATIONS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-4 font-display text-white">
                Live Sync with Common Saudi Medical CRMs
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">Odoo Health</div>
                <div className="text-[10px] text-purple-400 font-mono mt-1 uppercase">Custom ERP Sync</div>
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  Highly popular ERP system customized for Saudi medical centers. Real-time patient & billing sync.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">Vezeeta</div>
                <div className="text-[10px] text-purple-400 font-mono mt-1 uppercase">Directory Booking</div>
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  Middle East standard patient booking directory. Automated calendar sync prevents booking collisions.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">Dentasoft</div>
                <div className="text-[10px] text-purple-400 font-mono mt-1 uppercase">Specialist Dental CRM</div>
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  Riyadh dental clinic specific CRM. Syncs clinical charting, appointments, and lab orders.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">Cloud Clinic</div>
                <div className="text-[10px] text-purple-400 font-mono mt-1 uppercase">Localized SaaS</div>
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  KSA cloud-hosted clinical record management system. Fully integrated patient charts & invoices.
                </p>
              </div>

              <div className="p-6 bg-slate-900/40 border border-slate-900 rounded-xl">
                <div className="font-bold text-white text-base font-display">Salesforce Health</div>
                <div className="text-[10px] text-purple-400 font-mono mt-1 uppercase">Enterprise groups</div>
                <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">
                  Tailored for large multi-franchise groups in Saudi Arabia. Enterprise patient file synchronization.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>
      )}

      {/* 14 Months Roadmap */}
      {(presentationMode === 'scroll' || currentSlide === 8) && (
        <section id="slide-sec-8" className="py-20 bg-slate-900/10 border-b border-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-16">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              ROADMAP
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-4 font-display text-white">
              14 months from build to cash-flow positive.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-slate-900/40 border-l-4 border-l-emerald-500 border-y border-r border-slate-900 rounded-r-2xl">
              <span className="text-xs font-mono text-emerald-400 uppercase">M0 - M3</span>
              <h4 className="text-base font-bold text-white mt-2 mb-3 font-display">Build & Launch Phase 1</h4>
              <ul className="text-xs text-slate-400 space-y-2 font-light">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Core platform development</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> WhatsApp & Telegram API bindings</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> First 3 pilot clinics onboarded</li>
              </ul>
            </div>

            <div className="p-8 bg-slate-900/40 border-l-4 border-l-teal-500 border-y border-r border-slate-900 rounded-r-2xl">
              <span className="text-xs font-mono text-teal-400 uppercase">M3 - M9</span>
              <h4 className="text-base font-bold text-white mt-2 mb-3 font-display">Sell & Mature</h4>
              <ul className="text-xs text-slate-400 space-y-2 font-light">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> Direct-to-practice Saudi campaigns</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> AI response quality tuning (dialects)</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-teal-400 shrink-0" /> Expand to Eastern & Western clinical wings</li>
              </ul>
            </div>

            <div className="p-8 bg-slate-900/40 border-l-4 border-l-emerald-400 border-y border-r border-slate-900 rounded-r-2xl">
              <span className="text-xs font-mono text-emerald-400 uppercase">M10 - M14</span>
              <h4 className="text-base font-bold text-white mt-2 mb-3 font-display">Scale & Payback</h4>
              <ul className="text-xs text-slate-400 space-y-2 font-light">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Standard API distribution releases</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> 10% market obtainment targeted</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Operational positive breakeven attained</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Glossary Glossary */}
      {(presentationMode === 'scroll' || currentSlide === 9) && (
        <section id="slide-sec-9" className={`py-16 border-b ${theme === 'dark' ? 'bg-slate-900/20 border-slate-950' : 'bg-slate-50 border-slate-200'}`}>
        <div className="max-w-4xl mx-auto px-4">
          <h3 className={`text-xl font-bold font-display mb-8 text-center ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Clinical SaaS Technology Regulations</h3>
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-baseline gap-2 ${theme === 'dark' ? 'bg-slate-900/60 border-slate-900' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="font-mono font-bold text-emerald-400 text-xs shrink-0 sm:w-32">NCA ECC:</span>
              <p className={`text-xs font-light ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>National Cybersecurity Authority Essential Cybersecurity Controls - Saudi Arabia mandatory security policy framework.</p>
            </div>
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-baseline gap-2 ${theme === 'dark' ? 'bg-slate-900/60 border-slate-900' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="font-mono font-bold text-emerald-400 text-xs shrink-0 sm:w-32">SDAIA PDPL:</span>
              <p className={`text-xs font-light ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Saudi Data & AI Authority - Personal Data Protection Law. Regulates the localized storage and privacy of Saudi clinical patient telemetry.</p>
            </div>
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-baseline gap-2 ${theme === 'dark' ? 'bg-slate-900/60 border-slate-900' : 'bg-white border-slate-200 shadow-sm'}`}>
              <span className="font-mono font-bold text-emerald-400 text-xs shrink-0 sm:w-32">SAMA:</span>
              <p className={`text-xs font-light ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Saudi Arabian Monetary Authority - Central bank regulating payment gateways, deposit collection layers, and finance SaaS rules.</p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Lead Capture form specifically for Clinics (Waitlist) */}
      {(presentationMode === 'scroll' || currentSlide === 10) && (
        <section id="waitlist-section" className="py-24 border-t border-slate-900 bg-slate-950 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-xl mx-auto px-4 relative z-10">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-400/20 px-3 py-1 rounded-full font-mono">
              SECURE PRIORITY ONBOARDING
            </span>
            <h2 className="text-3xl font-extrabold mt-4 mb-3 font-display text-white">Join the Clinic Private Waitlist</h2>
            <p className="text-slate-400 text-sm font-light leading-relaxed">
              We operate closely with a limited batch of private clinics in Saudi Arabia to guarantee outstanding custom AI setup matching your practice.
            </p>
          </div>

          {submitSuccess ? (
            <div className="p-8 bg-slate-900 border border-emerald-500/30 rounded-2xl text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white font-display mb-2">Registration Secured!</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light mb-4">
                Thank you for applying. Our Saudi onboarding technician will contact you on WhatsApp to configure your first pilot assistant.
              </p>
              <div className="py-3 px-4 bg-emerald-500/10 text-emerald-400 font-mono text-sm inline-block rounded-lg mb-6 border border-emerald-500/25">
                YOUR PRIORITY TICKET: <strong className="font-bold text-white font-sans text-base">#CF-{ticketNumber}</strong>
              </div>
              <button
                onClick={() => setSubmitSuccess(false)}
                className="block w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-all"
              >
                Register Another Clinic
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-8 bg-slate-900/60 backdrop-blur border border-slate-900 rounded-3xl space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                  Clinic Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="e.g. Riyadh Pearl Aesthetics Clinic"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                    Director / Admin Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Dr. Abdulmohsen Al-Otaibi"
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                    WhatsApp Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+966 50 123 4567"
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                    City <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl text-sm text-slate-200 focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="Riyadh">Riyadh (الرياض)</option>
                    <option value="Jeddah">Jeddah (جدة)</option>
                    <option value="Dammam">Dammam (الدمام)</option>
                    <option value="Khobar">Khobar (الخبر)</option>
                    <option value="Mecca">Mecca (مكة المكرمة)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                    Practitioners / Doctors count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={practitionersCount}
                    onChange={(e) => setPractitionersCount(Number(e.target.value))}
                    className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-emerald-500/50 rounded-xl text-sm text-slate-100 focus:outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 font-mono">
                  Where do you actively advertise? (Select all)
                </label>
                <div className="flex flex-wrap gap-2">
                  {channelsList.map((ch) => {
                    const active = adChannels.includes(ch);
                    return (
                      <button
                        type="button"
                        key={ch}
                        onClick={() => handleChannelToggle(ch)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                          active
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 bg-teal-500 hover:bg-teal-600 !text-white font-extrabold rounded-xl shadow-lg shadow-teal-500/10 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Waitlist Application
              </button>
            </form>
          )}
        </div>
      </section>
      )}

      {/* Minimized Float Controls in bottom-right corner */}
      {isControlsMinimized && (
        <div className="fixed bottom-6 right-6 z-45 flex flex-col items-end gap-3">
          {/* Go to Top Button */}
          <button
            type="button"
            onClick={() => {
              setCurrentSlide(0);
              setTimeout(() => {
                document.getElementById('slide-sec-0')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className={`p-2.5 rounded-full border shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-800 text-emerald-400 hover:bg-slate-800 shadow-emerald-950/40'
                : 'bg-white border-slate-200 text-teal-600 hover:bg-slate-50 shadow-slate-300/40'
            }`}
            title="Go to the top"
          >
            <ArrowUp className="w-5 h-5" />
          </button>

          {/* Expand Controls Button */}
          <button
            type="button"
            onClick={() => setIsControlsMinimized(false)}
            className={`px-3.5 py-2.5 rounded-full border shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center gap-2.5 ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-800 text-emerald-400 hover:bg-slate-800 shadow-emerald-950/40'
                : 'bg-white border-slate-200 text-teal-600 hover:bg-slate-50 shadow-slate-300/40'
            }`}
            title="Expand Slide-by-slide controls (Keyboard navigation active)"
          >
            <div className="relative flex items-center justify-center">
              <span className="absolute inline-flex h-3 w-3 rounded-full bg-emerald-400/35 animate-ping"></span>
              <span className="relative flex items-center justify-center p-1 bg-emerald-500/10 rounded-full text-emerald-400">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <span className="text-xs font-bold font-mono tracking-tight select-none">
              {currentSlide + 1}/{totalSlides}
            </span>
          </button>
        </div>
      )}

      {/* Slide Navigation panel */}
      {!isControlsMinimized && (
        <div id="slide-deck-control-bar" className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-45 w-[92%] max-w-xl border backdrop-blur-md rounded-2xl p-4 shadow-2xl flex flex-col gap-3 transition-all duration-200 ${
          theme === 'dark' 
            ? 'bg-slate-900/90 border-slate-800 text-slate-100 shadow-emerald-950/20' 
            : 'bg-white/95 border-slate-200 text-slate-900 shadow-slate-200/50'
        }`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setPresentationMode(prev => prev === 'deck' ? 'scroll' : 'deck');
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 border transition-all cursor-pointer ${
                  presentationMode === 'deck'
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25'
                    : 'bg-teal-600 border-teal-600 text-white hover:bg-teal-700 shadow-md shadow-teal-600/10'
                }`}
              >
                {presentationMode === 'deck' ? '📁 Slide-by-Slide' : '📜 Scroll Mode'}
              </button>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold">
              <span className="text-emerald-400">{currentSlide + 1}</span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-400">{totalSlides}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentSlide === 0}
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                className={`p-1.5 min-w-[32px] rounded-lg border text-sm font-black transition-all flex items-center justify-center cursor-pointer ${
                  currentSlide === 0
                    ? 'opacity-30 cursor-not-allowed border-slate-800 text-slate-600'
                    : theme === 'dark'
                    ? 'bg-slate-850 hover:bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                }`}
                title="Previous Slide (Left Arrow)"
              >
                ←
              </button>
              <button
                type="button"
                disabled={currentSlide === totalSlides - 1}
                onClick={() => setCurrentSlide(prev => Math.min(totalSlides - 1, prev + 1))}
                className={`p-1.5 min-w-[32px] rounded-lg border text-sm font-black transition-all flex items-center justify-center cursor-pointer ${
                  currentSlide === totalSlides - 1
                    ? 'opacity-30 cursor-not-allowed border-slate-800 text-slate-600'
                    : theme === 'dark'
                    ? 'bg-slate-850 hover:bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-800'
                }`}
                title="Next Slide (Right Arrow)"
              >
                →
              </button>

              <span className={`w-px h-4 mx-1 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`} />

              <button
                type="button"
                onClick={() => setIsControlsMinimized(true)}
                className={`p-1.5 rounded-lg border transition-all flex items-center justify-center cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-600 hover:text-teal-650'
                }`}
                title="Minimize presentation controls"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Progress indicators */}
          <div className="grid grid-cols-11 gap-1.5">
            {slidesInfo.map((info) => (
              <button
                key={info.id}
                onClick={() => {
                  setCurrentSlide(info.id);
                  if (presentationMode === 'scroll') {
                    const targetId = info.id === 10 ? "waitlist-section" : `slide-sec-${info.id}`;
                    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  currentSlide === info.id
                    ? 'bg-emerald-400'
                    : theme === 'dark'
                    ? 'bg-slate-800 hover:bg-slate-700'
                    : 'bg-slate-200 hover:bg-slate-300'
                }`}
                title={info.title}
              />
            ))}
          </div>

          {/* Info panel */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-800/45 pt-2 px-1">
            <span className="font-semibold text-slate-300 tracking-tight flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>
              {slidesInfo[currentSlide].title}
            </span>
            <span className="hidden sm:inline font-mono text-[9px] text-slate-500 uppercase tracking-wider">
              Press ← or → keys to navigate
            </span>
          </div>
        </div>
      )}

      {/* Outer presentation footer */}
      {(presentationMode === 'scroll' || currentSlide === 10) && (
        <footer className="py-12 bg-slate-950 border-t border-slate-900 text-center text-slate-500 text-xs">
          <div className="max-w-7xl mx-auto px-4">
            <p>© 2026 ClinicFlow Inc. Engineered & Handcrafted with Precision for Saudi Healthcare Innovation.</p>
            <p className="mt-2 font-mono text-[10px] text-slate-600">Compliant with Saudi SDAIA Personal Data Protection Law (PDPL) & SAMA Regulations.</p>
          </div>
        </footer>
      )}
    </div>
  );
}
