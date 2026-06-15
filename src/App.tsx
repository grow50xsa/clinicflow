/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import PresentationView from './components/PresentationView';
import InfrastructurePresentation from './components/InfrastructurePresentation';
import CrmDashboardView from './components/CrmDashboardView';
import ApiDocsView from './components/ApiDocsView';
import { 
  getInitialPatientsForClinic,
  getInitialPostsForClinic,
  getInitialTriggersForClinic,
  getInitialLeadsForClinic,
  getInitialAppointmentsForClinic
} from './data/mockData';
import { PatientCRM, ScheduledPost, MarketingTrigger, ClinicWaitlistLead, Appointment } from './types';
import HakeemAssistant from './components/HakeemAssistant';

export default function App() {
  const isApiDocsRoute = () => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.toLowerCase().replace(/\/$/, '') === '/api-docs';
  };

  // Theme state: 'light' or 'dark'
  const getStoredTheme = (): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'dark';

    try {
      const stored = localStorage.getItem('cf_theme');
      if (stored === 'light' || stored === 'dark') return stored;
      return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    } catch (e) {
      return 'dark';
    }
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return getStoredTheme();
  });

  // Sync theme with localStorage & document root classes
  useEffect(() => {
    try {
      localStorage.setItem('cf_theme', theme);
    } catch (e) {}
    
    const root = window.document.documentElement;
    const body = window.document.body;
    root.classList.remove('theme-light', 'theme-dark', 'dark');
    body.classList.remove('theme-light', 'theme-dark', 'dark');

    if (theme === 'dark') {
      root.classList.add('theme-dark', 'dark');
      body.classList.add('theme-dark', 'dark');
      root.style.backgroundColor = '#0f172a';
      body.style.backgroundColor = '#080d1a';
      root.style.colorScheme = 'dark';
    } else {
      root.classList.add('theme-light');
      body.classList.add('theme-light');
      root.style.backgroundColor = '#f8fafc';
      body.style.backgroundColor = '#f4f7fa';
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isInfrastructureRoute = () => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname.toLowerCase().replace(/\/$/, '') === '/infrastructure';
  };

  if (isApiDocsRoute()) {
    return <ApiDocsView theme={theme} toggleTheme={toggleTheme} />;
  }

  if (isInfrastructureRoute()) {
    return <InfrastructurePresentation theme={theme} toggleTheme={toggleTheme} />;
  }

  // Navigation mode: 'presentation' or 'demo'
  const getInitialViewMode = (): 'presentation' | 'demo' => {
    if (typeof window === 'undefined') return 'presentation';
    const params = new URLSearchParams(window.location.search);
    return (params.get('admin') === 'waitlist' || params.get('demo') === 'true') ? 'demo' : 'presentation';
  };

  const hasHiddenAdminAccess = (): boolean => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === 'waitlist';
  };

  const [viewMode, setViewMode] = useState<'presentation' | 'demo'>(getInitialViewMode);
  const [hiddenAdminAccess] = useState<boolean>(hasHiddenAdminAccess);

  const getPageTitle = () => {
    if (typeof window === 'undefined') return 'ClinicFlow - Explained';
    const path = window.location.pathname.toLowerCase().replace(/\/$/, '');
    if (path === '/api-docs') return 'ClinicFlow - API Docs';
    if (path === '/infrastructure') return 'ClinicFlow - Infrastructure';
    const params = new URLSearchParams(window.location.search);
    return params.get('demo') === 'true' ? 'ClinicFlow - Interactive Demo' : 'ClinicFlow - Explained';
  };

  useEffect(() => {
    try {
      document.title = getPageTitle();
    } catch (e) {
      // document may be unavailable in some render environments
    }
  }, [viewMode]);

  // Active Clinic state
  const [activeClinic, setActiveClinic] = useState<string>(() => {
    try {
      return localStorage.getItem('cf_active_clinic') || 'riyadh_dental';
    } catch (e) {
      return 'riyadh_dental';
    }
  });

  // Sync active clinic with localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cf_active_clinic', activeClinic);
    } catch (e) {}
  }, [activeClinic]);
  // Unified global CRM state backed by localStorage
  const [patients, setPatients] = useState<PatientCRM[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [triggers, setTriggers] = useState<MarketingTrigger[]>([]);
  const [waitlistLeads, setWaitlistLeads] = useState<ClinicWaitlistLead[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Hydrate from localStorage when activeClinic changes
  useEffect(() => {
    try {
      const storedPatients = localStorage.getItem(`cf_patients_${activeClinic}`);
      const storedPosts = localStorage.getItem(`cf_posts_${activeClinic}`);
      const storedTriggers = localStorage.getItem(`cf_triggers_${activeClinic}`);
      const storedLeads = localStorage.getItem(`cf_leads_${activeClinic}`);
      const storedAppts = localStorage.getItem(`cf_appointments_${activeClinic}`);

      if (storedPatients) setPatients(JSON.parse(storedPatients));
      else setPatients(getInitialPatientsForClinic(activeClinic));

      if (storedPosts) setScheduledPosts(JSON.parse(storedPosts));
      else setScheduledPosts(getInitialPostsForClinic(activeClinic));

      if (storedTriggers) setTriggers(JSON.parse(storedTriggers));
      else setTriggers(getInitialTriggersForClinic(activeClinic));

      if (storedLeads) setWaitlistLeads(JSON.parse(storedLeads));
      else setWaitlistLeads(getInitialLeadsForClinic(activeClinic));

      if (storedAppts) setAppointments(JSON.parse(storedAppts));
      else setAppointments(getInitialAppointmentsForClinic(activeClinic));
    } catch (e) {
      console.error('Error reading localStorage config, defaulting to standard dataset.', e);
      setPatients(getInitialPatientsForClinic(activeClinic));
      setScheduledPosts(getInitialPostsForClinic(activeClinic));
      setTriggers(getInitialTriggersForClinic(activeClinic));
      setWaitlistLeads(getInitialLeadsForClinic(activeClinic));
      setAppointments(getInitialAppointmentsForClinic(activeClinic));
    }
  }, [activeClinic]);

  // Save changes to localStorage automatically to support persistent demo logic
  useEffect(() => {
    if (patients.length > 0) {
      localStorage.setItem(`cf_patients_${activeClinic}`, JSON.stringify(patients));
    }
  }, [patients, activeClinic]);

  useEffect(() => {
    if (scheduledPosts.length > 0) {
      localStorage.setItem(`cf_posts_${activeClinic}`, JSON.stringify(scheduledPosts));
    }
  }, [scheduledPosts, activeClinic]);

  useEffect(() => {
    if (triggers.length > 0) {
      localStorage.setItem(`cf_triggers_${activeClinic}`, JSON.stringify(triggers));
    }
  }, [triggers, activeClinic]);

  useEffect(() => {
    if (waitlistLeads.length > 0) {
      localStorage.setItem(`cf_leads_${activeClinic}`, JSON.stringify(waitlistLeads));
    }
  }, [waitlistLeads, activeClinic]);

  useEffect(() => {
    if (appointments.length > 0) {
      localStorage.setItem(`cf_appointments_${activeClinic}`, JSON.stringify(appointments));
    }
  }, [appointments, activeClinic]);

  const normalizeSaudiPhone = (value: string) => {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    let cleaned = digits;

    if (cleaned.startsWith('00966')) {
      cleaned = cleaned.slice(5);
    } else if (cleaned.startsWith('966')) {
      cleaned = cleaned.slice(3);
    } else if (cleaned.startsWith('0')) {
      cleaned = cleaned.slice(1);
    }

    if (cleaned.length > 9) {
      cleaned = cleaned.slice(-9);
    }

    if (cleaned.length === 9 && cleaned.startsWith('5')) {
      return `+966 ${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;
    }

    return value.trim();
  };

  // Hook up callback the pitch waitlist lead capture form
  const handleAddWaitlistLead = (newLead: Omit<ClinicWaitlistLead, 'id' | 'submittedAt' | 'status'>) => {
    const freshLeadItem: ClinicWaitlistLead = {
      ...newLead,
      whatsapp: normalizeSaudiPhone(newLead.whatsapp || ''),
      phone: normalizeSaudiPhone(newLead.phone || ''),
      id: 'lead_captured_' + Date.now(),
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'New',
      acquisitionType: 'Direct Pitch',
      actionLog: []
    };

    setWaitlistLeads(prev => [freshLeadItem, ...prev]);

    // Push simulated lead activity alert to the console logs as well as CRM
    console.log(`New Saudi Lead Registered: ${freshLeadItem.clinicName}. Contact: ${freshLeadItem.contactName}`);
  };

  // Register or count an email when a visitor clicks the demo launch
  const handleRegisterOrCountEmail = (email: string) => {
    const normalized = email.trim().toLowerCase();
    const existing = waitlistLeads.find(l => (l.email || '').toLowerCase() === normalized);

    if (existing) {
      const updated = { ...existing, accessCount: (existing.accessCount || 1) + 1 };
      setWaitlistLeads(prev => prev.map(l => l.id === existing.id ? updated : l));
      return { existing: true, lead: updated };
    }

    const newLead: ClinicWaitlistLead = {
      id: 'lead_web_' + Date.now(),
      clinicName: 'WebLead',
      contactName: '',
      whatsapp: '',
      city: '',
      practitionersCount: 0,
      adChannels: [],
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'New',
      acquisitionType: 'WebLead',
      actionLog: [],
      email: normalized,
      accessCount: 1,
      phone: ''
    };

    setWaitlistLeads(prev => [newLead, ...prev]);
    return { existing: false, lead: newLead };
  };

  const handleUpdateWaitlistLead = (id: string, updates: Partial<ClinicWaitlistLead>) => {
    let updatedLead: ClinicWaitlistLead | undefined;
    const formattedUpdates: Partial<ClinicWaitlistLead> = {
      ...updates,
      whatsapp: updates.whatsapp !== undefined ? normalizeSaudiPhone(updates.whatsapp || '') : updates.whatsapp,
      phone: updates.phone !== undefined ? normalizeSaudiPhone(updates.phone || '') : updates.phone,
    };

    setWaitlistLeads(prev => prev.map(l => {
      if (l.id === id) {
        updatedLead = { ...l, ...formattedUpdates };
        return updatedLead as ClinicWaitlistLead;
      }
      return l;
    }));
    return updatedLead;
  };

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-205 theme-${theme} ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {viewMode === 'presentation' ? (
        <PresentationView 
          onEnterDemo={() => setViewMode('demo')} 
          onAddWaitlistLead={handleAddWaitlistLead}
          onRegisterOrCountEmail={handleRegisterOrCountEmail}
          onUpdateWaitlistLead={handleUpdateWaitlistLead}
          registeredLeadsCount={waitlistLeads.length}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      ) : (
        <CrmDashboardView 
          patients={patients}
          scheduledPosts={scheduledPosts}
          triggers={triggers}
          waitlistLeads={waitlistLeads}
          appointments={appointments}
          setPatients={setPatients}
          setScheduledPosts={setScheduledPosts}
          setTriggers={setTriggers}
          setWaitlistLeads={setWaitlistLeads}
          setAppointments={setAppointments}
          onExitDemo={() => setViewMode('presentation')}
          theme={theme}
          toggleTheme={toggleTheme}
          activeClinic={activeClinic}
          setActiveClinic={setActiveClinic}
          hiddenAdminAccess={hiddenAdminAccess}
          initialTab={(typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('openSocial') === 'true') ? 'campaigns' : (hiddenAdminAccess ? 'waitlist' : 'analytics')}
        />
      )}
      <HakeemAssistant />
    </div>
  );
}
