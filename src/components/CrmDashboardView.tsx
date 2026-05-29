/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, Users, Calendar, MessageSquare, Clipboard, Share2, Sparkles, Plus,
  Search, ShieldCheck, Mail, ArrowRight, UserPlus, Phone, CreditCard, Clock, Check,
  Sliders, MessageCircle, AlertCircle, Trash2, Send, ChevronRight, User, RefreshCw, Star,
  Sun, Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PatientCRM, ScheduledPost, MarketingTrigger, ClinicWaitlistLead, Appointment, ClinicConfig 
} from '../types';
import { mockClinics } from '../data/mockData';
import PatientIntakeForm from './PatientIntakeForm';

interface CrmDashboardViewProps {
  patients: PatientCRM[];
  scheduledPosts: ScheduledPost[];
  triggers: MarketingTrigger[];
  waitlistLeads: ClinicWaitlistLead[];
  appointments: Appointment[];
  setPatients: React.Dispatch<React.SetStateAction<PatientCRM[]>>;
  setScheduledPosts: React.Dispatch<React.SetStateAction<ScheduledPost[]>>;
  setTriggers: React.Dispatch<React.SetStateAction<MarketingTrigger[]>>;
  setWaitlistLeads: React.Dispatch<React.SetStateAction<ClinicWaitlistLead[]>>;
  setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
  onExitDemo: () => void;
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
  activeClinic: string;
  setActiveClinic: (clinicId: string) => void;
  hiddenAdminAccess?: boolean;
  initialTab?: 'analytics' | 'patients' | 'posts' | 'triggers' | 'waitlist' | 'intake';
}

export default function CrmDashboardView({
  patients,
  scheduledPosts,
  triggers,
  waitlistLeads,
  appointments,
  setPatients,
  setScheduledPosts,
  setTriggers,
  setWaitlistLeads,
  setAppointments,
  onExitDemo,
  theme = 'dark',
  toggleTheme,
  activeClinic,
  setActiveClinic,
  hiddenAdminAccess = false,
  initialTab = 'analytics'
}: CrmDashboardViewProps) {
  
  // Navigation
  const [activeTab, setActiveTab] = useState<'analytics' | 'patients' | 'posts' | 'triggers' | 'waitlist' | 'intake'>(initialTab);

  // Search & Filter state
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || '');
  const [waitlistSearch, setWaitlistSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [leadActionType, setLeadActionType] = useState('Contacted');
  const [leadActionNotes, setLeadActionNotes] = useState('');
  const [leadDetailsDraft, setLeadDetailsDraft] = useState<Partial<ClinicWaitlistLead>>({});

  const selectedLead = waitlistLeads.find(lead => lead.id === selectedLeadId);

  const openLeadModal = (lead: ClinicWaitlistLead) => {
    const unifiedContact = lead.whatsapp || lead.phone || '';
    setSelectedLeadId(lead.id);
    setLeadDetailsDraft({
      clinicName: lead.clinicName,
      contactName: lead.contactName,
      whatsapp: unifiedContact,
      phone: unifiedContact,
      email: lead.email,
      city: lead.city,
      practitionersCount: lead.practitionersCount,
      adChannels: lead.adChannels,
      status: lead.status
    });
    setLeadActionType('Contacted');
    setLeadActionNotes('');
    setShowLeadModal(true);
  };

  const closeLeadModal = () => {
    setShowLeadModal(false);
    setSelectedLeadId('');
    setLeadDetailsDraft({});
    setLeadActionNotes('');
  };

  const logLeadAction = (lead: ClinicWaitlistLead, action: string, notes?: string) => ({
    id: 'lead_action_' + Date.now(),
    performedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    action,
    notes
  });

  const handleSaveLeadDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId) return;
    setWaitlistLeads(prev => prev.map(lead => {
      if (lead.id === selectedLeadId) {
        return { ...lead, ...leadDetailsDraft } as ClinicWaitlistLead;
      }
      return lead;
    }));
    closeLeadModal();
  };

  const handleAddLeadAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadId || !selectedLead) return;

    const actionEntry = logLeadAction(selectedLead, leadActionType, leadActionNotes);
    const nextStatus = leadActionType === 'Scheduled Demo' ? 'Demo Scheduled'
      : leadActionType === 'Onboarded' ? 'Onboarded'
      : leadActionType === 'Contacted' ? 'Contacted'
      : selectedLead.status;

    setWaitlistLeads(prev => prev.map(lead => {
      if (lead.id === selectedLeadId) {
        return {
          ...lead,
          status: nextStatus as ClinicWaitlistLead['status'],
          actionLog: [actionEntry, ...(lead.actionLog || [])]
        };
      }
      return lead;
    }));

    setLeadActionNotes('');
    setLeadActionType('Contacted');
  };

  const handleUpdateWaitlistStatus = (leadId: string, nextStatus: any) => {
    setWaitlistLeads(prev => prev.map(lead => {
      if (lead.id === leadId) {
        const statusEntry = logLeadAction(lead, `Status changed to ${nextStatus}`);
        return {
          ...lead,
          status: nextStatus,
          actionLog: [statusEntry, ...(lead.actionLog || [])]
        };
      }
      return lead;
    }));
  };

  // Keep selectedPatientId and modal appointment target patient ID in sync

  const formatSaudiPhone = (value: string) => {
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

  // Keep selectedPatientId and modal appointment target patient ID in sync
  React.useEffect(() => {
    if (patients.length > 0) {
      const exists = patients.some(p => p.id === selectedPatientId);
      if (!exists) {
        setSelectedPatientId(patients[0].id);
      }
    } else {
      setSelectedPatientId('');
    }
  }, [patients, activeClinic]);

  React.useEffect(() => {
    setNewAppt(prev => ({ ...prev, patientId: selectedPatientId }));
  }, [selectedPatientId]);

  // Interactive Form Dialog Modals/Controls
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '', age: 30, gender: 'Female' as 'Male' | 'Female',
    whatsapp: '', email: '', city: 'Riyadh' as any, notes: '', favoriteService: 'Teeth Whitening'
  });

  const [showAddPostModal, setShowAddPostModal] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '', captionAr: '', captionEn: '',
    platform: 'Instagram' as any, scheduledDate: '2026-06-15 12:00', imageCategory: 'dental' as any
  });

  const [showAddApptModal, setShowAddApptModal] = useState(false);
  const [newAppt, setNewAppt] = useState({
    patientId: selectedPatientId, service: 'Hollywood Smile Check',
    practitioner: 'Dr. Sarah Al-Ahmad', date: '2026-05-30', time: '16:00'
  });

  // Simulation controls state (for adding mock interactions or test triggers)
  const [simulatedPatientText, setSimulatedPatientText] = useState('');
  const [triggerLogMessages, setTriggerLogMessages] = useState<string[]>([
    'System: Marketing triggers initialized on local clinic environment.'
  ]);

  // Client 360 CRM Active States
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '', age: 30, gender: 'Female' as 'Male' | 'Female',
    whatsapp: '', email: '', city: 'Riyadh' as any, notes: '',
    favoriteServicesInput: ''
  });

  const [showLogVisitModal, setShowLogVisitModal] = useState(false);
  const [newVisitData, setNewVisitData] = useState({
    service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: ''
  });

  const [showLogInteractionModal, setShowLogInteractionModal] = useState(false);
  const [newInteractionData, setNewInteractionData] = useState({
    type: 'incoming' as 'incoming' | 'outgoing',
    channel: 'WhatsApp' as any,
    description: '',
    campaignName: ''
  });

  const [showAddTriggerModal, setShowAddTriggerModal] = useState(false);
  const [newTrigger, setNewTrigger] = useState({
    name: '',
    description: '',
    eventName: 'recent_visit_followup',
    channel: 'Email' as 'Email' | 'WhatsApp' | 'SMS',
    templateTextAr: '',
    templateTextEn: '',
    delayHours: 24
  });

  // Track the most recent Email trigger to show inside the mockup live feed
  const [lastDeliveredEmail, setLastDeliveredEmail] = useState<{
    toName: string;
    toEmail: string;
    subject: string;
    bodyAr: string;
    bodyEn: string;
    campaign: string;
    date: string;
  } | null>(null);

  const startEditingInfo = () => {
    if (!selectedPatient) return;
    setEditForm({
      name: selectedPatient.demographics.name,
      age: selectedPatient.demographics.age,
      gender: selectedPatient.demographics.gender,
      whatsapp: selectedPatient.demographics.whatsapp,
      email: selectedPatient.demographics.email || `${selectedPatient.demographics.name.toLowerCase().replace(/ /g, '')}@gmail.sa`,
      city: selectedPatient.demographics.city,
      notes: selectedPatient.demographics.notes || '',
      favoriteServicesInput: selectedPatient.favoriteServices.join(', ')
    });
    setIsEditingInfo(true);
  };

  const handleSaveDemographics = (e: React.FormEvent) => {
    e.preventDefault();
    setPatients(prev => prev.map(p => {
      if (p.id === selectedPatient.id) {
        return {
          ...p,
          demographics: {
            ...p.demographics,
            name: editForm.name,
            age: Number(editForm.age),
            gender: editForm.gender,
            whatsapp: editForm.whatsapp,
            email: editForm.email,
            city: editForm.city,
            notes: editForm.notes
          },
          favoriteServices: editForm.favoriteServicesInput.split(',').map(s => s.trim()).filter(Boolean)
        };
      }
      return p;
    }));
    setIsEditingInfo(false);

    setTriggerLogMessages(prev => [`System: Updated client profile details for "${editForm.name}".`, ...prev]);
  };

  const handleLogVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisitData.service) return;

    const freshVisit = {
      id: 'v_log_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      service: newVisitData.service,
      practitioner: newVisitData.practitioner,
      cost: Number(newVisitData.cost),
      notes: newVisitData.notes
    };

    setPatients(prev => prev.map(p => {
      if (p.id === selectedPatient.id) {
        // Log invoice interactions
        const invoiceInt = {
          id: 'sim_int_inv_' + Date.now(),
          type: 'outgoing' as const,
          channel: 'WhatsApp' as const,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          description: `Invoice Receipt: Completed procedure "${newVisitData.service}" conducted by ${newVisitData.practitioner}. Cost: SAR ${newVisitData.cost}. Registered to health profile.`
        };

        return {
          ...p,
          visits: [freshVisit, ...p.visits],
          visitsCount: p.visitsCount + 1,
          totalPayments: p.totalPayments + Number(newVisitData.cost),
          interactions: [invoiceInt, ...p.interactions]
        };
      }
      return p;
    }));

    // Alert system log
    const patientName = selectedPatient?.demographics.name || 'Patient';
    const logStr = `System: Clinical encounter registered for ${patientName} - "${newVisitData.service}" @ ${newVisitData.cost} SAR.`;
    setTriggerLogMessages(prev => [logStr, ...prev]);

    // Reset Form
    setNewVisitData({ service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: '' });
    setShowLogVisitModal(false);
  };

  const handleLogInteraction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInteractionData.description) return;

    const freshInt = {
      id: 'int_log_' + Date.now(),
      type: newInteractionData.type,
      channel: newInteractionData.channel,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      description: newInteractionData.description,
      campaignName: newInteractionData.campaignName || undefined
    };

    setPatients(prev => prev.map(p => {
      if (p.id === selectedPatient.id) {
        return {
          ...p,
          interactions: [freshInt, ...p.interactions]
        };
      }
      return p;
    }));

    // Alert system log
    const patientName = selectedPatient?.demographics.name || 'Patient';
    const logStr = `System: Logged ${newInteractionData.type} ${newInteractionData.channel} interaction for ${patientName}.`;
    setTriggerLogMessages(prev => [logStr, ...prev]);

    // Reset Form
    setNewInteractionData({
      type: 'incoming',
      channel: 'WhatsApp',
      description: '',
      campaignName: ''
    });
    setShowLogInteractionModal(false);
  };

  const handleCreateTrigger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTrigger.name || !newTrigger.templateTextAr) return;

    const freshTrigger: MarketingTrigger = {
      id: 'trig_' + Date.now(),
      name: newTrigger.name,
      description: newTrigger.description || `Automated marketing trigger for ${newTrigger.eventName}`,
      eventName: newTrigger.eventName,
      channel: newTrigger.channel,
      templateTextAr: newTrigger.templateTextAr,
      templateTextEn: newTrigger.templateTextEn || `Automated outreach sent via ${newTrigger.channel}`,
      isActive: true,
      delayHours: Number(newTrigger.delayHours)
    };

    setTriggers(prev => [...prev, freshTrigger]);
    setShowAddTriggerModal(false);

    // Reset Form
    setNewTrigger({
      name: '',
      description: '',
      eventName: 'recent_visit_followup',
      channel: 'Email',
      templateTextAr: '',
      templateTextEn: '',
      delayHours: 24
    });

    setTriggerLogMessages(prev => [`System: Registered automated trigger rule [${freshTrigger.name}].`, ...prev]);
  };

  // Selected patient data
  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  // Helper inside CRM state
  const refreshClinicData = () => {
    // Simply forces render refresh or logs status
    console.log('CRM active schema refreshed successfully.');
  };

  // Add simulated patient interaction (e.g. WhatsApp or Facebook message)
  const handleSimulateInteraction = (direction: 'incoming' | 'outgoing', pId: string, customText?: string) => {
    const text = customText || simulatedPatientText;
    if (!text.trim()) return;

    setPatients(prev => prev.map(p => {
      if (p.id === pId) {
        const newInt = {
          id: 'sim_int_' + Date.now(),
          type: direction,
          channel: 'WhatsApp' as const,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          description: text
        };
        const updatedInts = [newInt, ...p.interactions];
        
        // If outpatient, let's keep totals consistent
        return {
          ...p,
          interactions: updatedInts
        };
      }
      return p;
    }));

    if (!customText) {
      setSimulatedPatientText('');
    }
  };

  // Simulate Appointment confirmation
  const handleConfirmAppointment = (apptId: string) => {
    setAppointments(prev => prev.map(app => {
      if (app.id === apptId) {
        // Also add a WhatsApp confirmation interaction to the client file!
        const targetPatientId = app.patientId;
        const msgText = `Confirmed appointment: ${app.service} with ${app.practitioner} on ${app.date} at ${app.time}. Live WhatsApp reminder sent.`;
        handleSimulateInteraction('outgoing', targetPatientId, msgText);

        return { ...app, status: 'Confirmed' };
      }
      return app;
    }));
  };

  // Trigger automation mock action
  const handleTestMarketingTrigger = (triggerName: string, patientName: string, ch: string, textAr: string, textEn: string = '') => {
    const logStr = `Trigger fired [${triggerName}] for ${patientName} via ${ch}. Delivery Status: Success. Content: "${textAr.substring(0, 60)}..."`;
    setTriggerLogMessages(prev => [logStr, ...prev]);

    // Save to patient interaction timeline
    const targetPat = patients.find(p => p.demographics.name === patientName);
    if (targetPat) {
      handleSimulateInteraction('outgoing', targetPat.id, `Campaign Triggered (${triggerName}): Sent via ${ch}. "${textAr}"`);
      
      if (ch === 'Email') {
        setLastDeliveredEmail({
          toName: patientName,
          toEmail: targetPat.demographics.email || `${patientName.toLowerCase().replace(/ /g, '')}@gmail.sa`,
          subject: `✨ Specialized ClinicFlow Wellness Gift for ${patientName}`,
          bodyAr: textAr.replace('[PATIENT_NAME]', patientName),
          bodyEn: textEn.replace('[PATIENT_NAME]', patientName) || `Hi ${patientName}, your customized clinic re-engagement promotion is now live inside Riyadh.`,
          campaign: triggerName,
          date: new Date().toLocaleTimeString() + ' (Saudi Arabia Arab Time)'
        });
      }
    }
  };

  // Add Appointment handler
  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find(p => p.id === newAppt.patientId);
    if (!pat) return;

    const newAppointment: Appointment = {
      id: 'appt_' + Date.now(),
      patientId: pat.id,
      patientName: pat.demographics.name,
      patientWhatsapp: pat.demographics.whatsapp,
      service: newAppt.service,
      practitioner: newAppt.practitioner,
      date: newAppt.date,
      time: newAppt.time,
      status: 'Confirmed'
    };

    setAppointments(prev => [newAppointment, ...prev]);
    
    // Log as booking inside patient interactions
    handleSimulateInteraction('incoming', pat.id, `Patient booked treatment "${newAppt.service}" via scheduler interface.`);
    handleSimulateInteraction('outgoing', pat.id, `ClinicFlow WhatsApp: " موعدك مؤكد د. سارة في ${newAppt.date} الساعة ${newAppt.time}. نتشرف بزيارتك."`);

    setShowAddApptModal(false);
  };

  // Add Patient handler
  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.name || !newPatient.whatsapp) return;

    const newCrmPatient: PatientCRM = {
      id: 'p_new_' + Date.now(),
      demographics: {
         name: newPatient.name,
         age: Number(newPatient.age),
         gender: newPatient.gender,
         whatsapp: newPatient.whatsapp,
         email: newPatient.email || `${newPatient.name.toLowerCase().replace(/ /g, '')}@gmail.com`,
         city: newPatient.city,
         notes: newPatient.notes
      },
      visitsCount: 1,
      totalPayments: 350,
      favoriteServices: [newPatient.favoriteService],
      visits: [
        { id: 'v_init_' + Date.now(), date: new Date().toISOString().split('T')[0], service: newPatient.favoriteService, practitioner: 'Dr. Sarah Al-Ahmad', cost: 350, notes: 'First general intake visit.' }
      ],
      interactions: [
        { id: 'int_init_' + Date.now(), type: 'incoming', channel: 'WhatsApp', date: new Date().toISOString().replace('T', ' ').substring(0, 16), description: 'First contact: User requested online intake form registration' }
      ]
    };

    setPatients(prev => [newCrmPatient, ...prev]);
    setSelectedPatientId(newCrmPatient.id);
    setShowAddPatientModal(false);

    // Reset Form
    setNewPatient({
      name: '', age: 30, gender: 'Female', whatsapp: '', email: '', city: 'Riyadh', notes: '', favoriteService: 'Teeth Whitening'
    });
  };

  // Add Scheduled post handler
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title || !newPost.captionAr) return;

    const postItem: ScheduledPost = {
      id: 'post_new_' + Date.now(),
      title: newPost.title,
      captionAr: newPost.captionAr,
      captionEn: newPost.captionEn || `${newPost.title} published via scheduled clinic flow systems.`,
      platform: newPost.platform,
      scheduledDate: newPost.scheduledDate,
      status: 'Scheduled',
      imageCategory: newPost.imageCategory
    };

    setScheduledPosts(prev => [postItem, ...prev]);
    setShowAddPostModal(false);
  };

  // Delete waitlist lead helper
  const handleDeleteWaitlistLead = (leadId: string) => {
    setWaitlistLeads(prev => prev.filter(l => l.id !== leadId));
  };

  // Total Revenue Calculator
  const totalClinicRevenue = patients.reduce((acc, current) => acc + current.totalPayments, 0);

  // Filter lists
  const filteredPatients = patients.filter(p => p.demographics.name.toLowerCase().includes(patientSearch.toLowerCase()));
  const filteredWaitlist = waitlistLeads.filter(lead => {
    const searchValue = waitlistSearch.toLowerCase();
    const matchesSearch = lead.clinicName.toLowerCase().includes(searchValue)
      || lead.contactName.toLowerCase().includes(searchValue)
      || (lead.email || '').toLowerCase().includes(searchValue)
      || (lead.whatsapp || '').toLowerCase().includes(searchValue)
      || (lead.phone || '').toLowerCase().includes(searchValue);
    const matchesCity = cityFilter === 'All' || lead.city === cityFilter;
    return matchesSearch && matchesCity;
  });

  return (
    <div id="crm-layout-root" className={`min-h-screen flex flex-col font-sans transition-all duration-200 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Top Navigation / Stats bar */}
      <header className={`border-b shrink-0 relative z-20 transition-all duration-200 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={onExitDemo}
              className="text-xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-sky-600 hover:opacity-80 transition-opacity cursor-pointer text-left"
            >
              ClinicFlow <span className="text-slate-900 text-sm font-medium">B2B Clinic OS</span>
            </button>
            <span className="text-[11px] font-mono px-2 py-0.5 bg-teal-50 text-teal-700 rounded-md border border-teal-100 font-semibold">
              DEMO INTERACTIVE WORKSPACE
            </span>
          </div>

          <div className="flex items-center gap-3">
            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold ${
                  theme === 'dark' 
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white' 
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-teal-600'
                }`}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-teal-600" />
                    <span className="hidden sm:inline">Dark Mode</span>
                  </>
                )}
              </button>
            )}

            <span className="text-xs text-slate-500 hidden lg:inline font-medium">Active Practice Wing:</span>
            <select 
              value={activeClinic}
              onChange={(e) => setActiveClinic(e.target.value)}
              className={`border text-xs px-3 py-1.5 rounded-lg focus:outline-none focus:border-teal-400 cursor-pointer ${theme === 'dark' ? 'bg-slate-800 text-slate-200 border-slate-700' : 'bg-white text-slate-700 border-slate-250'}`}
            >
              {mockClinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.logo} {clinic.name}
                </option>
              ))}
            </select>
            <button
              onClick={onExitDemo}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              ← Back to Slide Deck
            </button>
          </div>

        </div>
      </header>

      {/* Main workspace container (sidebar + content pane) */}
      <div className="flex-1 flex flex-col lg:flex-row relative overflow-hidden">
        
        {/* Navigation Sidebar */}
        <nav className="w-full lg:w-64 bg-slate-900 shrink-0 border-r border-slate-800 p-5 flex flex-col gap-6 text-slate-300">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-2.5 mb-1">Clinic Workflows</span>
            
            <button
              onClick={() => setActiveTab('analytics')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeTab === 'analytics' 
                  ? 'bg-teal-600 text-white font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <TrendingUp className="w-4 h-4" />
                Clinic Math & Scheduler
              </span>
              <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
                activeTab === 'analytics' ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {appointments.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('patients')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeTab === 'patients' 
                  ? 'bg-teal-600 text-white font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4" />
                Social CRM Core (Patients)
              </span>
              <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
                activeTab === 'patients' ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {patients.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('posts')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeTab === 'posts' 
                  ? 'bg-teal-600 text-white font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4" />
                Social Scheduled Posts
              </span>
              <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
                activeTab === 'posts' ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {scheduledPosts.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('triggers')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeTab === 'triggers' 
                  ? 'bg-teal-600 text-white font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4" />
                Marketing Triggers
              </span>
              <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
                activeTab === 'triggers' ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {triggers.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('intake')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeTab === 'intake' 
                  ? 'bg-teal-600 text-white font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Clipboard className="w-4 h-4 text-emerald-400 animate-pulse" />
                Patient Self-Intake Form
              </span>
              <span className="px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold bg-emerald-500/20 text-emerald-300">
                FORM
              </span>
            </button>
          </div>

          {hiddenAdminAccess && (
            <div className="space-y-1.5 mt-auto border-t border-slate-800 pt-5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block px-2.5 mb-1">Waitlist Leads Captured</span>
              <button
                onClick={() => setActiveTab('waitlist')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium tracking-wide transition-all cursor-pointer ${
                  activeTab === 'waitlist' 
                    ? 'bg-teal-600 text-white font-bold' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Clipboard className="w-4 h-4" />
                  B2B Waitlist Admin
                </span>
                <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
                  activeTab === 'waitlist' ? 'bg-teal-700 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {waitlistLeads.length}
                </span>
              </button>
            </div>
          )}

          {/* Quick Info Box */}
          <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700 text-[11px] text-slate-350 space-y-1">
            <div className="font-semibold text-white flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
              Saudi PDPL Compliant
            </div>
            <p className="font-light leading-relaxed text-slate-400">
              Patient names, numbers, and clinical consult files are securely segmented at Riyadh data clusters.
            </p>
          </div>
        </nav>

        {/* Dynamic Content Pane */}
        <main className={`flex-1 overflow-y-auto p-6 lg:p-8 transition-colors duration-200 ${
          theme === 'dark' ? 'bg-slate-900 border-l border-slate-800' : 'bg-slate-50'
        }`}>
          
          {/* TAB 1: ANALYTICS & SCHEDULER */}
          {activeTab === 'analytics' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display">Clinic Math & Booking Scheduler</h2>
                  <p className="text-slate-500 text-xs font-light mt-0.5">Real-time mock analytics showing total revenue generated per patient and active scheduler calendar lists.</p>
                </div>
                <button
                  onClick={() => setShowAddApptModal(true)}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start hover:scale-[1.01] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Schedules New Live Appointment
                </button>
              </div>

              {/* Saudi Clinic Kpi Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-white border border-slate-200/65 rounded-2xl shadow-sm space-y-1.5 relative overflow-hidden">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Accumulated Patient Revenue</span>
                  <div className="text-3xl font-extrabold text-slate-900 font-display">
                    {totalClinicRevenue.toLocaleString()} <span className="text-xs text-slate-400 font-sans">SAR</span>
                  </div>
                  <div className="text-[10px] text-teal-600 font-mono tracking-wide mt-1 font-semibold">100% Patient File-linked Revenue</div>
                  <CreditCard className="absolute top-4 right-4 text-teal-600/5 w-8 h-8" />
                </div>

                <div className="p-5 bg-white border border-slate-200/65 rounded-2xl shadow-sm space-y-1.5 relative overflow-hidden">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Registered Social Patient Files</span>
                  <div className="text-3xl font-extrabold text-slate-900 font-display">{patients.length} Clients</div>
                  <div className="text-[10px] text-teal-600 font-mono tracking-wide mt-1 font-semibold">Unified Facebook & WhatsApp dossiers</div>
                  <Users className="absolute top-4 right-4 text-teal-600/5 w-8 h-8" />
                </div>

                <div className="p-5 bg-white border border-slate-200/65 rounded-2xl shadow-sm space-y-1.5 relative overflow-hidden">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Lead-to-Booking AI Rate</span>
                  <div className="text-3xl font-extrabold text-teal-600 font-display">74.2%</div>
                  <div className="text-[10px] text-slate-400 font-mono tracking-wide mt-1 font-semibold">Industry mean: 35.8% max</div>
                  <Sparkles className="absolute top-4 right-4 text-teal-600/5 w-8 h-8 animate-pulse" />
                </div>

                <div className="p-5 bg-white border border-slate-200/65 rounded-2xl shadow-sm space-y-1.5 relative overflow-hidden">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Automatic Intake Consent Status</span>
                  <div className="text-3xl font-extrabold text-slate-900 font-display">100% Secure</div>
                  <div className="text-[10px] text-teal-600 font-mono tracking-wide mt-1 font-semibold">Saudi PDPL Local Database Compliant</div>
                  <ShieldCheck className="absolute top-4 right-4 text-teal-600/5 w-8 h-8" />
                </div>
              </div>

              {/* Patient Revenue & Visit Ranking Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Ranking Panel */}
                <div className="p-6 bg-white border border-slate-200/65 rounded-2xl shadow-sm lg:col-span-1 space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5 border-b border-slate-50 pb-3">
                    <Star className="w-4 h-4 text-amber-500" />
                    Top Patients (SAR Revenue)
                  </h3>
                  <div className="space-y-3">
                    {patients.map((p, idx) => (
                      <div 
                        key={p.id} 
                        onClick={() => { setSelectedPatientId(p.id); setActiveTab('patients'); }}
                        className="p-3 bg-slate-50/75 hover:bg-slate-100 border border-slate-100 hover:border-slate-200 rounded-xl flex items-center justify-between cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-[11px] font-mono font-bold text-slate-400">#{idx+1}</div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{p.demographics.name}</div>
                            <div className="text-[9px] text-slate-500">Fav: {p.favoriteServices[0]}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-teal-600">{p.totalPayments.toLocaleString()} SAR</div>
                          <div className="text-[9px] text-slate-500">{p.visitsCount} visits</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Calendar Appointments List */}
                <div className="p-6 bg-white border border-slate-200/65 rounded-2xl shadow-sm lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-teal-600" />
                      Live Appointment Register
                    </h3>
                    <span className="text-[10px] font-mono text-teal-600 font-bold uppercase tracking-widest bg-teal-50 px-2.5 py-0.5 rounded">
                      Upcoming Weeks
                    </span>
                  </div>

                  <div className="space-y-3">
                    {appointments.map((app) => (
                      <div key={app.id} className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900">{app.patientName}</span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md border border-slate-200">{app.patientWhatsapp}</span>
                          </div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-2">
                            <span>Service: <strong className="font-semibold text-teal-600">{app.service}</strong></span>
                            <span className="text-slate-300">•</span>
                            <span>Doctor: <strong className="font-normal text-slate-600">{app.practitioner}</strong></span>
                          </div>
                          {app.assignedRoom && (
                            <div className="text-[9px] text-slate-405 font-mono">Room: {app.assignedRoom}</div>
                          )}
                        </div>

                        <div className="flex items-center gap-4 self-end sm:self-center">
                          <div className="text-right">
                            <div className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {app.date} @ {app.time}
                            </div>
                            <span className={`text-[9px] font-mono uppercase tracking-wider font-semibold ${
                              app.status === 'Confirmed' ? 'text-emerald-600' : 'text-amber-600 font-bold'
                            }`}>
                              {app.status === 'Confirmed' ? 'Confirmed ✓' : 'Pending AI Confirm ✦'}
                            </span>
                          </div>

                          {app.status !== 'Confirmed' ? (
                            <button
                              onClick={() => handleConfirmAppointment(app.id)}
                              className="px-3 py-1.5 bg-teal-50 hover:bg-teal-600 text-teal-600 hover:text-white border border-teal-100 hover:font-bold rounded text-xs transition-colors cursor-pointer"
                            >
                              Approve Booking
                            </button>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                              <Check className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

                      {/* TAB 2: ACTIVE SOCIAL PATIENTS CRM FILE */}
          {activeTab === 'patients' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display">Social CRM Core</h2>
                  <p className="text-slate-500 text-xs font-light mt-0.5">Demographics logs, visits, payments, and 100% of WhatsApp and Facebook interactions tracked chronologically.</p>
                </div>
                <button
                  onClick={() => setShowAddPatientModal(true)}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 self-start cursor-pointer font-sans"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Patient File
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left side: Patients list */}
                <div className={`lg:col-span-4 rounded-2xl p-4 shadow-sm space-y-4 border ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <div className="relative">
                    <Search className="absolute inset-y-0 left-3 flex items-center text-slate-400 w-4 h-4 my-auto" />
                    <input
                      type="text"
                      placeholder="Search patient file..."
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className={`w-full ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-400' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-teal-500'} pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none`}
                    />
                  </div>

                  <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                    {filteredPatients.map((p) => {
                      const selected = p.id === selectedPatientId;
                      return (
                        <div
                           key={p.id}
                           onClick={() => setSelectedPatientId(p.id)}
                           className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${
                             selected 
                               ? `${theme === 'dark' ? 'bg-teal-500/10 border-teal-400/20 text-teal-200' : 'bg-teal-50 border-teal-200 text-teal-950'} shadow-sm` 
                               : `${theme === 'dark' ? 'bg-slate-950/80 border-slate-700 text-slate-200 hover:border-slate-600' : 'bg-slate-50/50 border-slate-100 hover:border-slate-200 text-slate-700'}`
                           }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold font-display ${theme === 'dark' ? 'text-slate-100' : 'text-slate-950'}`}>{p.demographics.name}</span>
                            <span className="text-[10px] font-mono text-teal-600 font-bold">{p.totalPayments.toLocaleString()} SAR</span>
                          </div>
                          <p className={`text-[10px] mt-1 font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{p.demographics.whatsapp}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-[8px] uppercase font-mono px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-400' : 'bg-white border border-slate-200/60 text-slate-500'}`}>
                              {p.visitsCount} Visited
                            </span>
                            <span className={`text-[8px] uppercase font-mono px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                              {p.demographics.city}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right side: Detailed Social Folder */}
                <div className="lg:col-span-8 bg-white border border-slate-200/65 rounded-2xl p-6 shadow-sm space-y-6">
                  {selectedPatient ? (
                    <>
                      {/* Demographics Profile Segment (Editable) */}
                      {isEditingInfo ? (
                        <form onSubmit={handleSaveDemographics} className="space-y-4 p-5 bg-teal-50/40 border border-teal-100 rounded-2xl animate-fade-in text-xs">
                          <h4 className="text-sm font-bold text-slate-900 font-display">Edit Patient Profile details (360 File)</h4>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Full Name</label>
                              <input
                                type="text"
                                required
                                value={editForm.name}
                                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400"
                              />
                            </div>
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Age</label>
                              <input
                                type="number"
                                required
                                value={editForm.age}
                                onChange={(e) => setEditForm({...editForm, age: Number(e.target.value)})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Gender</label>
                              <select
                                value={editForm.gender}
                                onChange={(e) => setEditForm({...editForm, gender: e.target.value as any})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400 cursor-pointer"
                              >
                                <option value="Female">Female</option>
                                <option value="Male">Male</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">WhatsApp</label>
                              <input
                                type="text"
                                required
                                value={editForm.whatsapp}
                                onChange={(e) => setEditForm({...editForm, whatsapp: e.target.value})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-805 text-xs focus:outline-none focus:border-teal-400"
                              />
                            </div>
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">City</label>
                              <select
                                value={editForm.city}
                                onChange={(e) => setEditForm({...editForm, city: e.target.value as any})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-808 text-xs focus:outline-none cursor-pointer"
                              >
                                <option value="Riyadh">Riyadh</option>
                                <option value="Jeddah">Jeddah</option>
                                <option value="Dammam">Dammam</option>
                                <option value="Khobar">Khobar</option>
                                <option value="Mecca">Mecca</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Email Address</label>
                              <input
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400"
                              />
                            </div>
                            <div>
                              <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Intended Services (Comma Separated)</label>
                              <input
                                type="text"
                                value={editForm.favoriteServicesInput}
                                onChange={(e) => setEditForm({...editForm, favoriteServicesInput: e.target.value})}
                                className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Clinical & Social Notes</label>
                            <textarea
                              rows={2}
                              value={editForm.notes}
                              onChange={(e) => setEditForm({...editForm, notes: e.target.value})}
                              className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400 h-14 resize-none"
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => setIsEditingInfo(false)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Save File
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          {/* Demographic display bar */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-lg font-display uppercase">
                                {selectedPatient.demographics.name.substring(0, 2)}
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-slate-900 font-display mb-1">{selectedPatient.demographics.name}</h3>
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                                  <span>Age: <strong className="text-slate-800 font-semibold">{selectedPatient.demographics.age}</strong></span>
                                  <span>•</span>
                                  <span>City: <strong className="text-slate-800 font-semibold">{selectedPatient.demographics.city}</strong></span>
                                  <span>•</span>
                                  <span>Intended service: <strong className="text-teal-600 font-semibold">{selectedPatient.favoriteServices.join(', ')}</strong></span>
                                </div>
                              </div>
                            </div>

                            <div className="text-left sm:text-right bg-slate-50 p-3 rounded-xl border border-slate-100 shrink-0 w-full sm:w-auto">
                              <div className="text-[10px] uppercase font-mono text-slate-400 tracking-wider font-semibold">Total Revenue Generated</div>
                              <div className="text-xl font-bold text-teal-600 font-display">{selectedPatient.totalPayments.toLocaleString()} SAR</div>
                            </div>
                          </div>

                          {/* 360 CRM Active Manager Actions Toolbelt */}
                          <div className="flex flex-wrap items-center gap-2.5 bg-slate-50/50 p-3 rounded-xl border border-slate-150/60 text-xs">
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mr-2 shrink-0">Admin Actions:</span>
                            
                            <button
                              onClick={startEditingInfo}
                              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <User className="w-3.5 h-3.5 text-teal-600" />
                              Update Demographics
                            </button>

                            <button
                              onClick={() => {
                                setNewVisitData({ service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: '' });
                                setShowLogVisitModal(true);
                              }}
                              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <CreditCard className="w-3.5 h-3.5 text-emerald-555" />
                              Log Visit & Invoice
                            </button>

                            <button
                              onClick={() => {
                                setNewInteractionData({ type: 'incoming', channel: 'WhatsApp', description: '', campaignName: '' });
                                setShowLogInteractionModal(true);
                              }}
                              className="px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-sky-500" />
                              Log Communication Log
                            </button>
                          </div>
                        </>
                      )}

                      {/* Diagnostic Demographics Note */}
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <span className="text-[10px] font-mono uppercase text-slate-400 tracking-widest font-bold block">Social CRM Notes & Profile:</span>
                        <p className="text-xs text-slate-650 leading-relaxed font-light">
                          {selectedPatient.demographics.notes || "No special physical consultation notes. Registered in clinic platform via Facebook/TikTok campaigns."}
                        </p>
                      </div>

                      {/* Visited treatments records */}
                      <div>
                        <span className="text-[10px] font-mono uppercase text-slate-400 tracking-widest font-bold block mb-2.5">Visited Treatments & Invoices:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedPatient.visits.map((vis) => (
                            <div key={vis.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-teal-600">{vis.service}</span>
                                <span className="font-mono text-slate-400">{vis.date}</span>
                              </div>
                              <p className="text-[10px] text-slate-500 font-mono">Clinician: {vis.practitioner}</p>
                              <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 text-[10px]">
                                <span className="text-slate-500 truncate max-w-[150px]">{vis.notes || "Diagnostic treatment completed."}</span>
                                <span className="font-bold text-slate-900">{vis.cost} SAR</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Social Interactions timeline (Facebook & Whatsapp) */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase text-slate-400 tracking-widest font-bold">Social Interactions History Log:</span>
                          <span className="text-[9px] font-mono text-slate-500 uppercase">
                            Incoming: {(selectedPatient.interactions.filter(i => i.type === 'incoming')).length} | Outgoing: {(selectedPatient.interactions.filter(i => i.type === 'outgoing')).length}
                          </span>
                        </div>

                        {/* Interactive simulation input */}
                        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex gap-3">
                          <input
                            type="text"
                            placeholder="Simulate incoming WhatsApp text (e.g. 'Can I change my slot to 6 PM tomorrow?')"
                            value={simulatedPatientText}
                            onChange={(e) => setSimulatedPatientText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSimulateInteraction('incoming', selectedPatient.id);
                            }}
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-600"
                          />
                          <button
                            onClick={() => handleSimulateInteraction('incoming', selectedPatient.id)}
                            className="px-3.5 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700 hover:scale-[1.01] transition-all cursor-pointer font-sans"
                          >
                            Simulate Text
                          </button>
                        </div>

                        {/* Scrolling History layout */}
                        <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                          {selectedPatient.interactions.map((int) => {
                            const isIncoming = int.type === 'incoming';
                            return (
                              <div 
                                key={int.id} 
                                className={`flex gap-3 text-xs p-3 rounded-xl border leading-relaxed ${
                                  isIncoming 
                                    ? 'bg-slate-50 border-slate-100 mr-8' 
                                    : 'bg-teal-50/20 border-teal-100/40 ml-8'
                                }`}
                              >
                                {isIncoming ? (
                                  <div className="w-5 h-5 rounded-full shrink-0 bg-teal-50 border border-teal-100 flex items-center justify-center text-[10px] font-bold text-teal-600 uppercase">
                                    {int.channel === 'WhatsApp' ? 'WA' : 'FB'}
                                  </div>
                                ) : (
                                  <div className="w-5 h-5 rounded-full shrink-0 bg-emerald-50 border border-emerald-150 flex items-center justify-center text-[10px] font-bold text-emerald-600 uppercase">
                                    🤖
                                  </div>
                                )}
                                <div className="space-y-1 flex-1">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className={`font-bold ${isIncoming ? 'text-teal-600' : 'text-emerald-600'}`}>
                                      {isIncoming ? `Lead via ${int.channel}` : 'ClinicFlow System Response'}
                                    </span>
                                    <span className="font-mono text-slate-400">{int.date}</span>
                                  </div>
                                  <p className="text-slate-650 font-light">{int.description}</p>
                                  {int.campaignName && (
                                    <span className="inline-block text-[8.5px] font-mono px-1.5 py-0.5 bg-white text-slate-550 rounded border border-slate-200">
                                      Campaign: {int.campaignName}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-16 text-slate-400">
                      <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      Select a patient dossier on the left sidebar to view their full clinical interactions record.
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

               {/* TAB 3: SOCIAL SCHEDULED POSTS MANAGER */}
          {activeTab === 'posts' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display">Clinic Social scheduled Posts</h2>
                  <p className="text-slate-500 text-xs font-light mt-0.5">Automate and queue localized Instagram grid campaigns and WhatsApp updates directly inside clinic portal.</p>
                </div>
                <button
                  onClick={() => setShowAddPostModal(true)}
                  className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 self-start cursor-pointer font-sans"
                >
                  <Plus className="w-4 h-4" />
                  Create Social scheduled Post
                </button>
              </div>

              {/* Grid of Scheduled Posts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scheduledPosts.map((post) => (
                  <div key={post.id} className="p-6 bg-white border border-slate-200/65 rounded-2xl space-y-4 hover:border-slate-300 transition-colors shadow-sm relative overflow-hidden">
                    
                    {/* Visual post category header */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-widest font-mono">
                          {post.platform}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[10px] text-slate-500">{post.scheduledDate}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono uppercase tracking-wider font-bold ${
                        post.status === 'Published' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-amber-100 text-amber-700 border border-amber-200/60'
                      }`}>
                        {post.status}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-bold text-sm text-slate-900 font-display">{post.title}</h4>
                      
                      <div className="p-3 bg-slate-50 rounded-xl space-y-3 border border-slate-100">
                        {/* Arabic text block (Right aligned) */}
                        <p className="text-xs text-slate-800 text-right font-light leading-relaxed dir-rtl" style={{ direction: 'rtl' }}>
                          {post.captionAr}
                        </p>
                        
                        {/* Selected English translated layout */}
                        <div className="pt-2 border-t border-slate-200/60 text-[10.5px] text-slate-500 italic">
                          <span>English Translation preview:</span>
                          <p className="text-xs text-slate-600 mt-1 font-light leading-relaxed">
                            {post.captionEn}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-2">
                      <span className="text-slate-500">Asset Category: <strong className="font-mono text-slate-700">{post.imageCategory}</strong></span>
                      <button
                        onClick={() => {
                          // Change status to published immediately
                          setScheduledPosts(prev => prev.map(p => {
                            if (p.id === post.id) return { ...p, status: 'Published' };
                            return p;
                          }));
                        }}
                        className={`text-[10px] uppercase font-bold tracking-wider hover:underline cursor-pointer ${
                          post.status === 'Published' ? 'text-slate-400 pointer-events-none' : 'text-teal-600'
                        }`}
                      >
                        {post.status === 'Published' ? 'Successfully Blasted' : 'Blast Live Instantly'}
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: MARKETING AUTOMATION TRIGGERS CONTROL ROOM */}
          {activeTab === 'triggers' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display font-display">Marketing triggers Control Room</h2>
                  <p className="text-slate-500 text-xs font-light mt-0.5 font-sans">Automated campaigns initiated via SMS/WhatsApp sequences scheduled automatically based on recent patient appointments and clinic visits.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Active marketing rules list on left */}
                <div className="lg:col-span-8 space-y-4">
                  {triggers.map((trig) => (
                    <div key={trig.id} className="p-5 bg-white border border-slate-200/65 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className={`w-2.5 h-2.5 rounded-full ${trig.isActive ? 'bg-teal-600 animate-pulse' : 'bg-slate-300'}`}></span>
                          <h4 className="font-bold text-sm text-slate-900 font-display">{trig.name}</h4>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed font-light">{trig.description}</p>
                        
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-right space-y-1" style={{ direction: 'rtl' }}>
                          <span className="text-[9px] uppercase font-mono text-teal-600 font-bold tracking-widest block text-left">Trigger Template:</span>
                          <p className="text-xs text-slate-800 leading-relaxed font-semibold">{trig.templateTextAr}</p>
                        </div>

                        <div className="text-[10.5px] text-slate-500 italic">
                          <span>English Text:</span> {trig.templateTextEn}
                        </div>
                      </div>

                      <div className="shrink-0 space-y-3 self-end sm:self-center text-right">
                        <div>
                          <span className="text-[10px] font-mono uppercase bg-teal-50 text-teal-600 border border-teal-100/50 px-2 py-0.5 rounded-md font-bold">
                            {trig.channel}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold font-mono">Delay: {trig.delayHours} Hours</div>
                        
                        <div className="flex items-center gap-3 justify-end">
                          <button
                            onClick={() => {
                              // Trigger custom simulation
                              const testPatient = patients[0];
                              handleTestMarketingTrigger(trig.name, testPatient.demographics.name, trig.channel, trig.templateTextAr);
                            }}
                            className="text-[11px] font-bold text-teal-600 hover:text-teal-700 underline font-mono cursor-pointer"
                          >
                            Simulate Fire
                          </button>

                          <button
                            onClick={() => {
                              setTriggers(prev => prev.map(t => {
                                if (t.id === trig.id) return { ...t, isActive: !t.isActive };
                                return t;
                              }));
                            }}
                            className={`px-3 py-1 rounded-md text-[10px] font-bold border transition-colors ${
                              trig.isActive ? 'bg-teal-50 text-teal-700 border-teal-100' : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {trig.isActive ? 'Enabled' : 'Disabled'}
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Simulated execution logs box */}
                <div className="lg:col-span-4 bg-white border border-slate-200/65 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold block">Live marketing Delivery Logs:</span>
                    <button 
                      onClick={() => setTriggerLogMessages(['System: Terminal logs restarted.'])}
                      className="text-[9px] text-slate-400 hover:text-slate-650 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl h-80 overflow-y-auto space-y-4 font-mono text-[10px] text-slate-700 leading-relaxed scrollbar-thin">
                    {triggerLogMessages.map((msg, idx) => {
                      const isSystem = msg.startsWith('System:');
                      return (
                        <div key={idx} className={`pb-2 border-b border-slate-150/50 ${isSystem ? 'text-slate-400' : 'text-teal-600 font-semibold'}`}>
                          <span className="text-slate-400 block font-light">[{(new Date().toLocaleTimeString())}]</span>
                          {msg}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

             {/* TAB 5: B2B WAITLIST ADMINISTRATION */}
          {activeTab === 'waitlist' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-950 font-display">B2B Clinic Waitlist Administration</h2>
                  <p className="text-slate-500 text-xs font-light mt-0.5">Manage clinics who applied on the front landing presentation page. Coordinate their onboarding cycles.</p>
                </div>
              </div>

              {/* Waiting leads toolbar */}
              <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200/65 shadow-sm">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute inset-y-0 left-3 flex items-center text-slate-400 w-4 h-4 my-auto" />
                  <input
                    type="text"
                    placeholder="Search applied clinic name..."
                    value={waitlistSearch}
                    onChange={(e) => setWaitlistSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-4 py-2 text-xs rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold font-sans">City:</span>
                  <select
                    value={cityFilter}
                    onChange={(e) => setCityFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs text-slate-800 px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Saudi Cities</option>
                    <option value="Riyadh">Riyadh</option>
                    <option value="Jeddah">Jeddah</option>
                    <option value="Dammam">Dammam</option>
                    <option value="Khobar">Khobar</option>
                  </select>
                </div>
              </div>

              {/* CRM Clinic Leads register */}
              <div className="overflow-x-auto border border-slate-200/65 rounded-2xl bg-white shadow-sm">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 font-bold font-mono text-[10px] uppercase border-b border-slate-100">
                    <tr>
                      <th className="p-4">Clinic / Specialty</th>
                      <th className="p-4">Acquisition</th>
                      <th className="p-4">WhatsApp</th>
                      <th className="p-4">City</th>
                      <th className="p-4">Practitioners</th>
                      <th className="p-4">Ad channels used</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Onboarding Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredWaitlist.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => openLeadModal(lead)}
                            className="font-bold text-slate-900 text-left hover:text-teal-600 transition-colors"
                          >
                            {lead.clinicName || 'New Lead'}
                          </button>
                          <div className="text-[10px] text-slate-500 mt-0.5">Contact: {lead.contactName || 'Unknown'}</div>
                          <div className="text-[9px] text-slate-400 font-mono">Date submitted: {lead.submittedAt}</div>
                        </td>
                        <td className="p-4 font-bold text-slate-800">{lead.acquisitionType || '—'}</td>
                        <td className="p-4 font-mono text-teal-600 font-semibold">
                          {formatSaudiPhone(lead.whatsapp || lead.phone || '') || '—'}
                        </td>
                        <td className="p-4 font-bold text-slate-800">{lead.city || '—'}</td>
                        <td className="p-4 font-mono text-center font-semibold text-slate-700">
                          {lead.practitionersCount > 0 ? `${lead.practitionersCount} Drs` : '—'}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {lead.adChannels.map((c, i) => (
                              <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] rounded font-semibold font-mono border border-slate-200/40">
                                {c}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold font-mono tracking-wider ${
                            lead.status === 'Onboarded' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : lead.status === 'Demo Scheduled' 
                              ? 'bg-teal-50 text-teal-700 border border-teal-100'
                              : lead.status === 'Contacted'
                              ? 'bg-purple-50 text-purple-700 border border-purple-100'
                              : 'bg-amber-55 text-amber-700 border border-amber-200'
                          }`}>
                            {lead.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            <select
                              value={lead.status}
                              onChange={(e) => handleUpdateWaitlistStatus(lead.id, e.target.value as any)}
                              className="bg-slate-105 border border-slate-200 text-[10px] text-slate-800 px-2 py-1 rounded-xl focus:outline-none cursor-pointer"
                            >
                              <option value="New">New</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Demo Scheduled">Scheduled Demo</option>
                              <option value="Onboarded">Active Platform</option>
                            </select>

                            <button
                              onClick={() => handleDeleteWaitlistLead(lead.id)}
                              className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-xl transition-all cursor-pointer"
                              title="Delete registration"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredWaitlist.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400 italic bg-slate-50/50">
                          No clinic waitlist registrations match current search filters. Try submitting a test clinic on the pitch deck.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <AnimatePresence>
                {showLeadModal && selectedLead && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
                  >
                    <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200 overflow-hidden">
                      <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-200">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">Lead details & action log</h3>
                          <p className="text-slate-500 text-sm">Update the registration, add a follow-up action, or schedule the demo.</p>
                        </div>
                        <button
                          type="button"
                          onClick={closeLeadModal}
                          className="text-slate-400 hover:text-slate-700 transition"
                        >
                          Close
                        </button>
                      </div>

                      <div className="grid gap-6 p-6 lg:grid-cols-[1.4fr_0.85fr]">
                        <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
                          <div className="grid gap-6 sm:grid-cols-2">
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Clinic / Specialty</label>
                              <input
                                type="text"
                                value={leadDetailsDraft.clinicName || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, clinicName: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Contact name</label>
                              <input
                                type="text"
                                value={leadDetailsDraft.contactName || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, contactName: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">WhatsApp</label>
                              <input
                                type="text"
                                value={leadDetailsDraft.whatsapp || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, whatsapp: e.target.value, phone: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Phone</label>
                              <input
                                type="text"
                                value={leadDetailsDraft.phone || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, phone: e.target.value, whatsapp: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Email</label>
                              <input
                                type="email"
                                value={leadDetailsDraft.email || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, email: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">City</label>
                              <input
                                type="text"
                                value={leadDetailsDraft.city || ''}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, city: e.target.value }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Doctors</label>
                              <input
                                type="number"
                                min={0}
                                value={leadDetailsDraft.practitionersCount ?? 0}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, practitionersCount: Number(e.target.value) }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              />
                            </div>
                            <div className="space-y-3 sm:col-span-2">
                              <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Status</label>
                              <select
                                value={leadDetailsDraft.status || selectedLead.status}
                                onChange={(e) => setLeadDetailsDraft(prev => ({ ...prev, status: e.target.value as ClinicWaitlistLead['status'] }))}
                                className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Demo Scheduled">Demo Scheduled</option>
                                <option value="Onboarded">Onboarded</option>
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <button
                                type="button"
                                onClick={handleSaveLeadDetails}
                                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
                              >
                                Save details
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                            <div>
                              <h4 className="text-sm font-semibold text-slate-900">Register action</h4>
                              <p className="text-slate-500 text-xs">Track what you did for this lead and when.</p>
                            </div>

                            <form onSubmit={handleAddLeadAction} className="grid gap-4 mt-4">
                              <div className="grid gap-3">
                                <div>
                                  <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Action</label>
                                  <select
                                    value={leadActionType}
                                    onChange={(e) => setLeadActionType(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                                  >
                                    <option>Contacted</option>
                                    <option>Scheduled Demo</option>
                                    <option>Onboarded</option>
                                    <option>Follow-up call</option>
                                    <option>Left voicemail</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-500">Notes</label>
                                  <input
                                    type="text"
                                    value={leadActionNotes}
                                    onChange={(e) => setLeadActionNotes(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                                    placeholder="Optional summary"
                                  />
                                </div>
                              </div>
                              <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-2xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 transition"
                              >
                                Save action
                              </button>
                            </form>
                          </div>

                          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                            <div className="mb-4 flex items-center justify-between">
                              <div>
                                <p className="text-sm font-semibold text-slate-900">Action history</p>
                                <p className="text-xs text-slate-500">Most recent first.</p>
                              </div>
                            </div>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                              {(selectedLead.actionLog || []).length === 0 ? (
                                <div className="rounded-2xl bg-white p-4 text-xs text-slate-500">No actions registered yet.</div>
                              ) : (
                                (selectedLead.actionLog || []).map(entry => (
                                  <div key={entry.id} className="rounded-2xl bg-white p-3 border border-slate-200">
                                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                                      <span>{entry.performedAt}</span>
                                      <span className="font-semibold text-slate-700">{entry.action}</span>
                                    </div>
                                    {entry.notes && <p className="mt-2 text-sm text-slate-600">{entry.notes}</p>}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* TAB 6: DIGITAL INTAKE FORM (SANDBOX) */}
          {activeTab === 'intake' && (
            <PatientIntakeForm 
              patients={patients}
              setPatients={setPatients}
              setSelectedPatientId={setSelectedPatientId}
              setActiveTab={setActiveTab}
              setTriggerLogMessages={setTriggerLogMessages}
              handleSimulateInteraction={handleSimulateInteraction}
            />
          )}

        </main>
      </div>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 text-center py-5 text-[11px] text-slate-500 font-medium shrink-0">
        ClinicFlow Saudi Growth OS Workspace • Sandbox Environment. Persistence handled dynamically inside local secure storage.
      </footer>

      {/* MODAL 1: SCHEDULES NEW APPOINTMENT */}
      {showAddApptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl animate-fade-in">
            <h3 className="text-base font-bold text-slate-900 font-display">Schedule New Clinic Slot</h3>
            
            <form onSubmit={handleCreateAppointment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Select Registered Patient</label>
                <select
                  value={newAppt.patientId}
                  onChange={(e) => setNewAppt({ ...newAppt, patientId: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"
                >
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.demographics.name} ({p.demographics.whatsapp})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Treatment/Service</label>
                  <input
                    type="text"
                    required
                    value={newAppt.service}
                    onChange={(e) => setNewAppt({ ...newAppt, service: e.target.value })}
                    placeholder="e.g. Veneer Polishing"
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Clinic Practitioner</label>
                  <input
                    type="text"
                    required
                    value={newAppt.practitioner}
                    onChange={(e) => setNewAppt({ ...newAppt, practitioner: e.target.value })}
                    placeholder="Dr. Sarah Al-Ahmad"
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Date</label>
                  <input
                    type="date"
                    required
                    value={newAppt.date}
                    onChange={(e) => setNewAppt({ ...newAppt, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Time</label>
                  <input
                    type="text"
                    required
                    placeholder="18:00"
                    value={newAppt.time}
                    onChange={(e) => setNewAppt({ ...newAppt, time: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 font-sans">
                <button
                  type="button"
                  onClick={() => setShowAddApptModal(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD NEW PATIENT FILE */}
      {showAddPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl animate-fade-in font-sans">
            <h3 className="text-base font-bold text-slate-900 font-display">Create CRM Patient Dossier</h3>
            
            <form onSubmit={handleCreatePatient} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={newPatient.name}
                  onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                  placeholder="e.g. Alanoud Al-Fayez"
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Age</label>
                  <input
                    type="number"
                    required
                    value={newPatient.age}
                    onChange={(e) => setNewPatient({ ...newPatient, age: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Gender</label>
                  <select
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">WhatsApp phone</label>
                  <input
                    type="text"
                    required
                    value={newPatient.whatsapp}
                    onChange={(e) => setNewPatient({ ...newPatient, whatsapp: e.target.value })}
                    placeholder="+966 50 222 3333"
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">City</label>
                  <select
                    value={newPatient.city}
                    onChange={(e) => setNewPatient({ ...newPatient, city: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"
                  >
                    <option value="Riyadh">Riyadh</option>
                    <option value="Jeddah">Jeddah</option>
                    <option value="Dammam">Dammam</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Initial Favorite treatment</label>
                <input
                  type="text"
                  value={newPatient.favoriteService}
                  onChange={(e) => setNewPatient({ ...newPatient, favoriteService: e.target.value })}
                  placeholder="e.g. Veneers Check"
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-900 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Clinical constraints/notes</label>
                <textarea
                  value={newPatient.notes}
                  onChange={(e) => setNewPatient({ ...newPatient, notes: e.target.value })}
                  placeholder="e.g. High aesthetic smile redesign patient. Preferred Dr. Sarah."
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs h-16 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddPatientModal(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors rounded-xl font-bold cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Create Patient File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CREATE SCHEDULED SOCIAL POST */}
      {showAddPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm animate-fade-in font-sans">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-950 font-display">Queue Clinical Campaign Post</h3>
            
            <form onSubmit={handleCreatePost} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="e.g. Weekend Flash Veneers Promotion"
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Platform</label>
                  <select
                    value={newPost.platform}
                    onChange={(e) => setNewPost({ ...newPost, platform: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Snapchat">Snapchat</option>
                    <option value="Facebook">Facebook</option>
                    <option value="WhatsApp Status">WhatsApp Status</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Visual Theme</label>
                  <select
                    value={newPost.imageCategory}
                    onChange={(e) => setNewPost({ ...newPost, imageCategory: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"
                  >
                    <option value="dental">Dental aesthetics</option>
                    <option value="derma">Dermatology skincare</option>
                    <option value="clinic">Clinical Trust</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Scheduled Time</label>
                  <input
                    type="text"
                    required
                    value={newPost.scheduledDate}
                    onChange={(e) => setNewPost({ ...newPost, scheduledDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Arabic Copy (Capsule / High Conversational RTL)</label>
                <textarea
                  required
                  rows={3}
                  value={newPost.captionAr}
                  onChange={(e) => setNewPost({ ...newPost, captionAr: e.target.value })}
                  placeholder="ابتسامتك هوليوود جاهزة؟ احجز استشارتك المجانية اليوم للفينيرز..."
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-900 focus:outline-none text-xs leading-relaxed text-right"
                  style={{ direction: 'rtl' }}
                />
              </div>

              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">English Copy preview</label>
                <textarea
                  rows={2}
                  value={newPost.captionEn}
                  onChange={(e) => setNewPost({ ...newPost, captionEn: e.target.value })}
                  placeholder="Hollywood smile is ready? Book your complimentary evaluation check today..."
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddPostModal(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  Schedule Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
