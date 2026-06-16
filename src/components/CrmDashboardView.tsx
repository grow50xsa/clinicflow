/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp, Users, Calendar, MessageSquare, Clipboard, Share2, Sparkles, Plus,
  Search, ShieldCheck, Mail, ArrowRight, UserPlus, Phone, CreditCard, Clock, Check,
  Sliders, MessageCircle, AlertCircle, Trash2, Send, ChevronRight, User, RefreshCw, Star,
  Sun, Moon, HelpCircle, PlugZap, Lock, Zap, BarChart2, Globe, Activity, CheckCircle2,
  FileText, Settings, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  PatientCRM, ScheduledPost, MarketingTrigger, ClinicWaitlistLead, Appointment, ClinicConfig
} from '../types';
import { mockClinics } from '../data/mockData';
import {
  convertToFHIRPatient,
  convertFromFHIRPatient,
  convertToFHIRAppointment,
  convertToFHIREncounter
} from '../services/fhir';
import PatientIntakeForm from './PatientIntakeForm';
import { generateCampaignCopy, isCerebrasConfigured } from '../services/cerebrasClient';
import explanationImg from '../assets/explanation.png';
import facebookLogo from '../../IMG ver colors/Facebook.png';
import instagramLogo from '../../IMG ver colors/Instagram.png';
import snapchatLogo from '../../IMG ver colors/Snapchat.png';
import tiktokLogo from '../../IMG ver colors/Tiktok.png';
import whatsappLogo from '../../IMG ver colors/WhatsApp.png';
import xLogo from '../../IMG ver colors/x.png';

type DashboardTab =
  | 'analytics'
  | 'patients'
  | 'intake'
  | 'spoc'
  | 'campaigns'
  | 'pipeline'
  | 'social'
  | 'widgets'
  | 'audit'
  | 'waitlist'
  | 'help'
  | 'platform';

type DemoRole = 'reception' | 'doctor' | 'nurse' | 'accounts' | 'marketing' | 'owner';

const demoRoles: Array<{ id: DemoRole; label: string; tab: DashboardTab; summary: string; }> = [
  { id: 'reception', label: 'Reception', tab: 'spoc', summary: 'Answer new leads, update patient files, and book appointments.' },
  { id: 'doctor', label: 'Doctor', tab: 'campaigns', summary: 'Review campaign wording, service positioning, and patient context.' },
  { id: 'nurse', label: 'Nurse', tab: 'intake', summary: 'Review intake forms, consent, symptoms, and preparation notes.' },
  { id: 'accounts', label: 'Accounts', tab: 'analytics', summary: 'Track revenue, booking value, and source attribution.' },
  { id: 'marketing', label: 'Marketing', tab: 'campaigns', summary: 'Manage scheduled posts, follow-ups, and campaign automations.' },
  { id: 'owner', label: 'Clinic Owner', tab: 'platform', summary: 'See the whole operating system and what each module does.' }
];

// ─── Types for new features ────────────────────────────────────────────────────
interface SpocMessage { type: 'patient' | 'agent' | 'system'; sender: string; time: string; text: string; }
interface SpocLead { id: string; name: string; token: string; channel: string; date: string; status: 'NEW' | 'REPLIED'; preview: string; phone: string; messages: SpocMessage[]; }
interface PipelineLead { id: string; name: string; source: string; value: number; date: string; stage: 'New Inquiry' | 'Contacted' | 'Consultation Booked' | 'Converted/Active'; }
interface AuditEntry { id: string; timestamp: string; operator: string; category: string; summary: string; }

// ─── Props ─────────────────────────────────────────────────────────────────────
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
  initialTab?: DashboardTab;
}

export default function CrmDashboardView({
  patients, scheduledPosts, triggers, waitlistLeads, appointments,
  setPatients, setScheduledPosts, setTriggers, setWaitlistLeads, setAppointments,
  onExitDemo, theme = 'dark', toggleTheme, activeClinic, setActiveClinic,
  hiddenAdminAccess = false, initialTab = 'analytics'
}: CrmDashboardViewProps) {

  // ─── Navigation ──────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [activeRole, setActiveRole] = useState<DemoRole>('owner');
  const selectedRole = demoRoles.find(r => r.id === activeRole) || demoRoles[0];
  const handleRoleChange = (roleId: DemoRole) => {
    const next = demoRoles.find(r => r.id === roleId);
    if (!next) return;
    setActiveRole(roleId);
    setActiveTab(next.tab);
  };

  // ─── Existing CRM state ───────────────────────────────────────────────────────
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || '');
  const [waitlistSearch, setWaitlistSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [leadActionType, setLeadActionType] = useState('Contacted');
  const [leadActionNotes, setLeadActionNotes] = useState('');
  const [leadDetailsDraft, setLeadDetailsDraft] = useState<Partial<ClinicWaitlistLead>>({});
  const selectedLead = waitlistLeads.find(l => l.id === selectedLeadId);
  const openLeadModal = (lead: ClinicWaitlistLead) => {
    const contact = lead.whatsapp || lead.phone || '';
    setSelectedLeadId(lead.id);
    setLeadDetailsDraft({ clinicName: lead.clinicName, contactName: lead.contactName, whatsapp: contact, phone: contact, email: lead.email, city: lead.city, practitionersCount: lead.practitionersCount, adChannels: lead.adChannels, status: lead.status });
    setLeadActionType('Contacted'); setLeadActionNotes(''); setShowLeadModal(true);
  };
  const closeLeadModal = () => { setShowLeadModal(false); setSelectedLeadId(''); setLeadDetailsDraft({}); setLeadActionNotes(''); };
  const logLeadAction = (lead: ClinicWaitlistLead, action: string, notes?: string) => ({ id: 'la_' + Date.now(), performedAt: new Date().toISOString().replace('T', ' ').substring(0, 16), action, notes });
  const handleSaveLeadDetails = (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedLeadId) return;
    setWaitlistLeads(prev => prev.map(l => l.id === selectedLeadId ? { ...l, ...leadDetailsDraft } as ClinicWaitlistLead : l));
    closeLeadModal();
  };
  const handleAddLeadAction = (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedLeadId || !selectedLead) return;
    const entry = logLeadAction(selectedLead, leadActionType, leadActionNotes);
    const nextStatus = leadActionType === 'Scheduled Demo' ? 'Demo Scheduled' : leadActionType === 'Onboarded' ? 'Onboarded' : leadActionType === 'Contacted' ? 'Contacted' : selectedLead.status;
    setWaitlistLeads(prev => prev.map(l => l.id === selectedLeadId ? { ...l, status: nextStatus as ClinicWaitlistLead['status'], actionLog: [entry, ...(l.actionLog || [])] } : l));
    setLeadActionNotes(''); setLeadActionType('Contacted');
  };
  const handleUpdateWaitlistStatus = (leadId: string, nextStatus: any) => {
    setWaitlistLeads(prev => prev.map(l => {
      if (l.id !== leadId) return l;
      const e = logLeadAction(l, `Status changed to ${nextStatus}`);
      return { ...l, status: nextStatus, actionLog: [e, ...(l.actionLog || [])] };
    }));
  };

  const formatSaudiPhone = (value: string) => {
    if (!value) return ''; const digits = value.replace(/\D/g, ''); let c = digits;
    if (c.startsWith('00966')) c = c.slice(5); else if (c.startsWith('966')) c = c.slice(3); else if (c.startsWith('0')) c = c.slice(1);
    if (c.length > 9) c = c.slice(-9);
    if (c.length === 9 && c.startsWith('5')) return `+966 ${c.slice(0, 2)} ${c.slice(2, 5)} ${c.slice(5)}`;
    return value.trim();
  };

  React.useEffect(() => {
    if (patients.length > 0) { if (!patients.some(p => p.id === selectedPatientId)) setSelectedPatientId(patients[0].id); }
    else setSelectedPatientId('');
  }, [patients, activeClinic]);
  React.useEffect(() => { setNewAppt(prev => ({ ...prev, patientId: selectedPatientId })); }, [selectedPatientId]);

  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', age: 30, gender: 'Female' as 'Male' | 'Female', whatsapp: '', email: '', city: 'Riyadh' as any, notes: '', favoriteService: 'Teeth Whitening' });
  const [showAddPostModal, setShowAddPostModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', captionAr: '', captionEn: '', platform: 'Instagram' as any, scheduledDate: '2026-06-15 12:00', imageCategory: 'dental' as any });
  const [showAddApptModal, setShowAddApptModal] = useState(false);
  const [newAppt, setNewAppt] = useState({ patientId: selectedPatientId, service: 'Hollywood Smile Check', practitioner: 'Dr. Sarah Al-Ahmad', date: '2026-05-30', time: '16:00' });
  const [simulatedPatientText, setSimulatedPatientText] = useState('');
  const [triggerLogMessages, setTriggerLogMessages] = useState<string[]>(['System: Marketing triggers initialized on local clinic environment.']);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', age: 30, gender: 'Female' as 'Male' | 'Female', whatsapp: '', email: '', city: 'Riyadh' as any, notes: '', favoriteServicesInput: '' });
  const [showLogVisitModal, setShowLogVisitModal] = useState(false);
  const [newVisitData, setNewVisitData] = useState({ service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: '' });
  const [showLogInteractionModal, setShowLogInteractionModal] = useState(false);
  const [newInteractionData, setNewInteractionData] = useState({ type: 'incoming' as 'incoming' | 'outgoing', channel: 'WhatsApp' as any, description: '', campaignName: '' });
  const [showAddTriggerModal, setShowAddTriggerModal] = useState(false);
  const [newTrigger, setNewTrigger] = useState({ name: '', description: '', eventName: 'recent_visit_followup', channel: 'Email' as 'Email' | 'WhatsApp' | 'SMS', templateTextAr: '', templateTextEn: '', delayHours: 24 });
  const [lastDeliveredEmail, setLastDeliveredEmail] = useState<{ toName: string; toEmail: string; subject: string; bodyAr: string; bodyEn: string; campaign: string; date: string; } | null>(null);

  // FHIR Integration States
  const [patientDetailSubTab, setPatientDetailSubTab] = useState<'timeline' | 'fhir'>('timeline');
  const [fhirResourceToShow, setFhirResourceToShow] = useState<'Patient' | 'Appointments' | 'Encounters'>('Patient');
  const [showFhirImportModal, setShowFhirImportModal] = useState(false);
  const [fhirImportText, setFhirImportText] = useState('');
  const [fhirImportError, setFhirImportError] = useState<string | null>(null);
  const [fhirImportSuccess, setFhirImportSuccess] = useState<boolean>(false);

  const startEditingInfo = () => {
    if (!selectedPatient) return;
    setEditForm({ name: selectedPatient.demographics.name, age: selectedPatient.demographics.age, gender: selectedPatient.demographics.gender, whatsapp: selectedPatient.demographics.whatsapp, email: selectedPatient.demographics.email || `${selectedPatient.demographics.name.toLowerCase().replace(/ /g, '')}@gmail.sa`, city: selectedPatient.demographics.city, notes: selectedPatient.demographics.notes || '', favoriteServicesInput: selectedPatient.favoriteServices.join(', ') });
    setIsEditingInfo(true);
  };

  const handleSaveDemographics = (e: React.FormEvent) => {
    e.preventDefault();
    setPatients(prev => prev.map(p => p.id !== selectedPatient.id ? p : { ...p, demographics: { ...p.demographics, name: editForm.name, age: Number(editForm.age), gender: editForm.gender, whatsapp: editForm.whatsapp, email: editForm.email, city: editForm.city, notes: editForm.notes }, favoriteServices: editForm.favoriteServicesInput.split(',').map(s => s.trim()).filter(Boolean) }));
    setIsEditingInfo(false);
    setTriggerLogMessages(prev => [`System: Updated client profile details for "${editForm.name}".`, ...prev]);
  };

  const handleLogVisit = (e: React.FormEvent) => {
    e.preventDefault(); if (!newVisitData.service) return;
    const freshVisit = { id: 'v_log_' + Date.now(), date: new Date().toISOString().split('T')[0], service: newVisitData.service, practitioner: newVisitData.practitioner, cost: Number(newVisitData.cost), notes: newVisitData.notes };
    setPatients(prev => prev.map(p => {
      if (p.id !== selectedPatient.id) return p;
      const inv = { id: 'sim_inv_' + Date.now(), type: 'outgoing' as const, channel: 'WhatsApp' as const, date: new Date().toISOString().replace('T', ' ').substring(0, 16), description: `Invoice Receipt: Completed procedure "${newVisitData.service}" conducted by ${newVisitData.practitioner}. Cost: SAR ${newVisitData.cost}. Registered to health profile.` };
      return { ...p, visits: [freshVisit, ...p.visits], visitsCount: p.visitsCount + 1, totalPayments: p.totalPayments + Number(newVisitData.cost), interactions: [inv, ...p.interactions] };
    }));
    setTriggerLogMessages(prev => [`System: Clinical encounter registered for ${selectedPatient?.demographics.name} - "${newVisitData.service}" @ ${newVisitData.cost} SAR.`, ...prev]);
    setNewVisitData({ service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: '' }); setShowLogVisitModal(false);
  };

  const handleLogInteraction = (e: React.FormEvent) => {
    e.preventDefault(); if (!newInteractionData.description) return;
    const fi = { id: 'int_log_' + Date.now(), type: newInteractionData.type, channel: newInteractionData.channel, date: new Date().toISOString().replace('T', ' ').substring(0, 16), description: newInteractionData.description, campaignName: newInteractionData.campaignName || undefined };
    setPatients(prev => prev.map(p => p.id !== selectedPatient.id ? p : { ...p, interactions: [fi, ...p.interactions] }));
    setTriggerLogMessages(prev => [`System: Logged ${newInteractionData.type} ${newInteractionData.channel} interaction for ${selectedPatient?.demographics.name}.`, ...prev]);
    setNewInteractionData({ type: 'incoming', channel: 'WhatsApp', description: '', campaignName: '' }); setShowLogInteractionModal(false);
  };

  const handleImportFhirPatient = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(fhirImportText);
      if (parsed.resourceType !== 'Patient') {
        setFhirImportError('Invalid FHIR Resource: resourceType must be "Patient"');
        return;
      }
      
      const partialCRM = convertFromFHIRPatient(parsed);
      const newImportedPatient: PatientCRM = {
        id: 'patient_fhir_' + Date.now(),
        demographics: {
          name: partialCRM.demographics?.name || 'Unknown FHIR Import',
          age: partialCRM.demographics?.age || 30,
          gender: partialCRM.demographics?.gender || 'Female',
          whatsapp: partialCRM.demographics?.whatsapp || '+966 50 000 0000',
          email: partialCRM.demographics?.email || 'patient@fhir-import.sa',
          city: partialCRM.demographics?.city || 'Riyadh',
          notes: partialCRM.demographics?.notes || 'Imported via FHIR payload.'
        },
        visitsCount: partialCRM.visitsCount || 0,
        totalPayments: partialCRM.totalPayments || 0,
        favoriteServices: partialCRM.favoriteServices || [],
        visits: [],
        interactions: [
          {
            id: 'int_import_' + Date.now(),
            type: 'incoming',
            channel: 'SMS',
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            description: 'Patient file generated via official HL7 FHIR Patient Resource payload import.'
          }
        ]
      };
      
      setPatients(prev => [newImportedPatient, ...prev]);
      setSelectedPatientId(newImportedPatient.id);
      setFhirImportSuccess(true);
      setFhirImportError(null);
      setTriggerLogMessages(prev => [`System: Imported patient "${newImportedPatient.demographics.name}" via FHIR JSON successfully.`, ...prev]);
      setTimeout(() => {
        setShowFhirImportModal(false);
        setFhirImportSuccess(false);
      }, 1500);
    } catch (err: any) {
      setFhirImportError(`JSON Parsing Error: ${err?.message || 'Invalid format'}`);
    }
  };

  const handleCreateTrigger = (e: React.FormEvent) => {
    e.preventDefault(); if (!newTrigger.name || !newTrigger.templateTextAr) return;
    const t: MarketingTrigger = { id: 'trig_' + Date.now(), name: newTrigger.name, description: newTrigger.description || `Automated marketing trigger for ${newTrigger.eventName}`, eventName: newTrigger.eventName, channel: newTrigger.channel, templateTextAr: newTrigger.templateTextAr, templateTextEn: newTrigger.templateTextEn || `Automated outreach sent via ${newTrigger.channel}`, isActive: true, delayHours: Number(newTrigger.delayHours) };
    setTriggers(prev => [...prev, t]); setShowAddTriggerModal(false);
    setNewTrigger({ name: '', description: '', eventName: 'recent_visit_followup', channel: 'Email', templateTextAr: '', templateTextEn: '', delayHours: 24 });
    setTriggerLogMessages(prev => [`System: Registered automated trigger rule [${t.name}].`, ...prev]);
  };

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  const handleSimulateInteraction = (direction: 'incoming' | 'outgoing', pId: string, customText?: string) => {
    const text = customText || simulatedPatientText; if (!text.trim()) return;
    setPatients(prev => prev.map(p => p.id !== pId ? p : { ...p, interactions: [{ id: 'sim_int_' + Date.now(), type: direction, channel: 'WhatsApp' as const, date: new Date().toISOString().replace('T', ' ').substring(0, 16), description: text }, ...p.interactions] }));
    if (!customText) setSimulatedPatientText('');
  };

  const handleConfirmAppointment = (apptId: string) => {
    setAppointments(prev => prev.map(app => {
      if (app.id !== apptId) return app;
      handleSimulateInteraction('outgoing', app.patientId, `Confirmed appointment: ${app.service} with ${app.practitioner} on ${app.date} at ${app.time}. Live WhatsApp reminder sent.`);
      return { ...app, status: 'Confirmed' };
    }));
  };

  const handleTestMarketingTrigger = (triggerName: string, patientName: string, ch: string, textAr: string, textEn: string = '') => {
    const logStr = `Trigger fired [${triggerName}] for ${patientName} via ${ch}. Delivery Status: Success. Content: "${textAr.substring(0, 60)}..."`;
    setTriggerLogMessages(prev => [logStr, ...prev]);
    const targetPat = patients.find(p => p.demographics.name === patientName);
    if (targetPat) {
      handleSimulateInteraction('outgoing', targetPat.id, `Campaign Triggered (${triggerName}): Sent via ${ch}. "${textAr}"`);
      if (ch === 'Email') setLastDeliveredEmail({ toName: patientName, toEmail: targetPat.demographics.email || `${patientName.toLowerCase().replace(/ /g, '')}@gmail.sa`, subject: `✨ Specialized ClinicFlow Wellness Gift for ${patientName}`, bodyAr: textAr.replace('[PATIENT_NAME]', patientName), bodyEn: textEn.replace('[PATIENT_NAME]', patientName) || `Hi ${patientName}, your customized clinic re-engagement promotion is now live inside Riyadh.`, campaign: triggerName, date: new Date().toLocaleTimeString() + ' (Saudi Arabia Arab Time)' });
    }
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault(); const pat = patients.find(p => p.id === newAppt.patientId); if (!pat) return;
    const a: Appointment = { id: 'appt_' + Date.now(), patientId: pat.id, patientName: pat.demographics.name, patientWhatsapp: pat.demographics.whatsapp, service: newAppt.service, practitioner: newAppt.practitioner, date: newAppt.date, time: newAppt.time, status: 'Confirmed' };
    setAppointments(prev => [a, ...prev]);
    handleSimulateInteraction('incoming', pat.id, `Patient booked treatment "${newAppt.service}" via scheduler interface.`);
    handleSimulateInteraction('outgoing', pat.id, `ClinicFlow WhatsApp: " موعدك مؤكد د. سارة في ${newAppt.date} الساعة ${newAppt.time}. نتشرف بزيارتك."`);
    setShowAddApptModal(false);
  };

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault(); if (!newPatient.name || !newPatient.whatsapp) return;
    const p: PatientCRM = { id: 'p_new_' + Date.now(), demographics: { name: newPatient.name, age: Number(newPatient.age), gender: newPatient.gender, whatsapp: newPatient.whatsapp, email: newPatient.email || `${newPatient.name.toLowerCase().replace(/ /g, '')}@gmail.com`, city: newPatient.city, notes: newPatient.notes }, visitsCount: 1, totalPayments: 350, favoriteServices: [newPatient.favoriteService], visits: [{ id: 'v_init_' + Date.now(), date: new Date().toISOString().split('T')[0], service: newPatient.favoriteService, practitioner: 'Dr. Sarah Al-Ahmad', cost: 350, notes: 'First general intake visit.' }], interactions: [{ id: 'int_init_' + Date.now(), type: 'incoming', channel: 'WhatsApp', date: new Date().toISOString().replace('T', ' ').substring(0, 16), description: 'First contact: User requested online intake form registration' }] };
    setPatients(prev => [p, ...prev]); setSelectedPatientId(p.id); setShowAddPatientModal(false);
    setNewPatient({ name: '', age: 30, gender: 'Female', whatsapp: '', email: '', city: 'Riyadh', notes: '', favoriteService: 'Teeth Whitening' });
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault(); if (!newPost.title || !newPost.captionAr) return;
    setScheduledPosts(prev => [{ id: 'post_new_' + Date.now(), title: newPost.title, captionAr: newPost.captionAr, captionEn: newPost.captionEn || `${newPost.title} published via scheduled clinic flow systems.`, platform: newPost.platform, scheduledDate: newPost.scheduledDate, status: 'Scheduled', imageCategory: newPost.imageCategory }, ...prev]);
    setShowAddPostModal(false);
  };

  const handleDeleteWaitlistLead = (leadId: string) => setWaitlistLeads(prev => prev.filter(l => l.id !== leadId));
  const totalClinicRevenue = patients.reduce((acc, p) => acc + p.totalPayments, 0);
  const filteredPatients = patients.filter(p => p.demographics.name.toLowerCase().includes(patientSearch.toLowerCase()));
  const filteredWaitlist = waitlistLeads.filter(lead => {
    const s = waitlistSearch.toLowerCase();
    const matchSearch = lead.clinicName.toLowerCase().includes(s) || lead.contactName.toLowerCase().includes(s) || (lead.email || '').toLowerCase().includes(s) || (lead.whatsapp || '').toLowerCase().includes(s);
    const matchCity = cityFilter === 'All' || lead.city === cityFilter;
    return matchSearch && matchCity;
  });

  // ─── NEW: SPOC Feed State ────────────────────────────────────────────────────
  const [spocLeads, setSpocLeads] = useState<SpocLead[]>([
    { id: 'spoc-1', name: 'Amira Al-Faisal', token: 'CF-TOK-INV-992', channel: 'Web Form', date: '2026-06-06 14:15', status: 'NEW', phone: '+966 50 201 3948', preview: 'I would like to know the cost of Invisalign packages and if they are covered by Tawuniya insurance.', messages: [{ type: 'patient', sender: 'Lead Inquirer', time: '2026-06-06 14:10', text: 'Hi there, I am interested in Invisalign treatments.' }, { type: 'system', sender: 'System', time: '2026-06-06 14:11', text: '[System Audit: 2026-06-06 14:11] Incoming lead registered. Token CF-TOK-INV-992. Auto-acknowledgement dispatched.' }, { type: 'patient', sender: 'Lead Inquirer', time: '2026-06-06 14:15', text: 'I would like to know the cost of Invisalign packages and if they are covered by Tawuniya insurance.' }] },
    { id: 'spoc-2', name: 'Omar bin Fahad', token: 'CF-TOK-SMS-105', channel: 'Two-Way SMS', date: '2026-06-06 11:30', status: 'REPLIED', phone: '+966 55 334 8821', preview: '"Awesome, scheduled for tomorrow morning."', messages: [{ type: 'patient', sender: 'Lead Inquirer', time: '2026-06-06 11:10', text: 'I want to book a scaling appointment. Are you available tomorrow?' }, { type: 'agent', sender: 'Reception', time: '2026-06-06 11:25', text: 'Yes, we have slots available at 10am and 2pm tomorrow. Which do you prefer?' }, { type: 'patient', sender: 'Lead Inquirer', time: '2026-06-06 11:30', text: 'Awesome, scheduled for tomorrow morning.' }] },
    { id: 'spoc-3', name: 'Faisal Al-Oteibi', token: 'CF-TOK-GBP-553', channel: 'Google Business Profile', date: '2026-06-06 15:05', status: 'NEW', phone: '+966 53 882 1190', preview: '"Are you open for pediatric dental emergencies during weekends?"', messages: [{ type: 'patient', sender: 'Lead Inquirer', time: '2026-06-06 15:05', text: 'Are you open for pediatric dental emergencies during weekends?' }] },
  ]);
  const [activeSpocId, setActiveSpocId] = useState<string>('spoc-1');
  const [spocReply, setSpocReply] = useState('');
  const activeSpocDetail = spocLeads.find(l => l.id === activeSpocId);

  // ─── NEW: Pipeline State ─────────────────────────────────────────────────────
  const [pipelineLeads, setPipelineLeads] = useState<PipelineLead[]>([
    { id: 'pl-1', name: 'Alanoud Al-Fayez', source: 'Instagram Ad Lead', value: 12000, date: '2026-06-06 15:18', stage: 'New Inquiry' },
    { id: 'pl-2', name: 'Khalid bin Abdulaziz', source: 'Google Search / Invisalign', value: 18000, date: '2026-06-06 11:20', stage: 'Contacted' },
    { id: 'pl-3', name: 'Noura Al-Shehri', source: 'Web Form / Teeth Whitening', value: 1500, date: '2026-06-05 14:00', stage: 'Consultation Booked' },
    { id: 'pl-4', name: 'Yasmine Al-Saud', source: 'Direct WhatsApp', value: 18500, date: '2026-06-04 09:12', stage: 'Converted/Active' },
  ]);

  // ─── NEW: Audit Log State ────────────────────────────────────────────────────
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    { id: 'al-1', timestamp: '2026-06-06 15:30:12', operator: 'System', category: 'AES-256 KEY ROTATED', summary: 'Database telemetry encryption keys rotated automatically for Patient SDAIA compliance.' },
    { id: 'al-2', timestamp: '2026-06-06 15:20:45', operator: 'Dr. Sophia Lin', category: 'ACCESSED PATIENT DOSSIER', summary: 'Dr. Sophia Lin accessed medical files and WhatsApp records for Yasmine Al-Saud.' },
    { id: 'al-3', timestamp: '2026-06-06 14:15:32', operator: 'ClinicFlow AI System', category: 'LEAD INGESTED', summary: 'Ingested lead Amira Al-Faisal from Riyadh Web Contact Form (Token CF-TOK-INV-992).' },
    { id: 'al-4', timestamp: '2026-06-06 13:44:01', operator: 'Reception', category: 'APPOINTMENT CONFIRMED', summary: 'Appointment confirmed for Sultan Al-Harbi, Metal Braces Force Adjustment, 2026-06-02 10:00.' },
    { id: 'al-5', timestamp: '2026-06-06 12:00:00', operator: 'System', category: 'CAMPAIGN TRIGGER FIRED', summary: 'Post-Visit Hygiene Care Instruction trigger dispatched for Fahad bin Abdullah via WhatsApp.' },
  ]);

  const addAuditEntry = (operator: string, category: string, summary: string) => {
    setAuditLog(prev => [{ id: 'al_' + Date.now(), timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19), operator, category, summary }, ...prev]);
  };

  // ─── NEW: Campaign Engine State ──────────────────────────────────────────────
  const [campaignSubTab, setCampaignSubTab] = useState<'copywriter' | 'calendar' | 'triggers' | 'review'>('copywriter');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [pendingReviewPosts, setPendingReviewPosts] = useState([
    {
      id: 'pr-1',
      platform: 'Instagram',
      text: '✨ Transform your smile with the latest Invisalign clear aligners! 🦷 Designed discreetly to blend with your lifestyle. Enjoy a 30% special promotion valid this month only in Riyadh. Book your consult with our top orthodontists today! #Invisalign #SaudiClinic #ClinicFlow',
      photos: [],
      dateCreated: '2026-06-11 15:30',
      status: 'Pending Review'
    }
  ]);

  const handleSendForReview = () => {
    const newPost = {
      id: 'pr_' + Date.now(),
      platform: selectedSocialNetwork,
      text: campaignSocialTexts[selectedSocialNetwork] || '',
      photos: [...campaignPhotos],
      dateCreated: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'Pending Review'
    };
    setPendingReviewPosts(prev => [newPost, ...prev]);
    addAuditEntry('Reception', 'SENT FOR REVIEW', 'Social post for ' + selectedSocialNetwork + ' sent for Doctor review.');
    setShowPreviewModal(false);
    setCampaignSubTab('review');
  };

  const handleApproveAndPost = (id, platform) => {
    setPendingReviewPosts(prev => prev.map(p => p.id === id ? { ...p, status: 'Published' } : p));
    addAuditEntry('Doctor', 'CAMPAIGN SOCIAL PUBLISHED', 'Simulated post to ' + platform + ' approved by Doctor and published.');
  };

  const handleRejectReview = (id) => {
    setPendingReviewPosts(prev => prev.filter(p => p.id !== id));
    addAuditEntry('Doctor', 'CAMPAIGN SOCIAL REJECTED', 'Social post was rejected and removed.');
  };
  const [campaignDialect, setCampaignDialect] = useState('Najdi Dialect (Riyadh, central)');
  const [campaignTreatment, setCampaignTreatment] = useState('Invisalign Aligners');
  const [selectedCampaignDraft, setSelectedCampaignDraft] = useState('Premium Invisalign Clear Aligners Promotion (Draft)');
  const [campaignArCopy, setCampaignArCopy] = useState('تبغى ابتسامة مستقيمة بدون إحراج التقويم المعدني؟ 🦷 تقنية إنفيزالين المبتكرة تمنحك الثقة الكاملة بابتسامة غير مرئية. عيادات كلينيك فلو تقدم خصومات خاصة على باقات التقويم الشفاف هذا الأسبوع في الرياض! احجز استشارتك المجانية الآن.');
  const [campaignEnCopy, setCampaignEnCopy] = useState('Looking for straight teeth without orthodontic metal brackets? 🦷 Invisalign clear aligners give you complete confidence with an invisible smile. Enjoy special aesthetic alignment packages this week in Riyadh! Secure your complimentary consult today.');
  const [campaignApproved, setCampaignApproved] = useState(false);
  const safetyChecks = ['Saudi SDAIA PDPL Consent Verifier', 'SAMA Bank Guidelines', 'NCA ECC Compliance', 'Medical Claims Auto-Redaction'];

  // --- AI SOCIAL MEDIA STUDIO STATES ---
  const [campaignPromotions, setCampaignPromotions] = useState('Offer valid for Saudi citizens and residents. Save 30% this week. T&C Apply.');
  const [campaignPhotos, setCampaignPhotos] = useState([]);
  const [selectedSocialNetwork, setSelectedSocialNetwork] = useState('Instagram');
  const [campaignSocialTexts, setCampaignSocialTexts] = useState({
    Twitter: '',
    Instagram: '',
    TikTok: '',
    Snapchat: '',
    Facebook: '',
  });
  const [isCampaignGenerating, setIsCampaignGenerating] = useState(false);
  const [campaignGenerationError, setCampaignGenerationError] = useState('');

  const handleCampaignPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newPhotos = Array.from(e.target.files).map((file: File) => URL.createObjectURL(file));
      setCampaignPhotos(prev => [...prev, ...newPhotos]);
    }
  };

  const removeCampaignPhoto = (index) => {
    setCampaignPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleGenerateSocialPost = async (network) => {
    setCampaignGenerationError('');
    const baseText = `${selectedCampaignDraft}\nTreatment: ${campaignTreatment}\nDialect: ${campaignDialect}\nPromotions: ${campaignPromotions}`;

    if (!isCerebrasConfigured()) {
      const fallback = `[Demo fallback: ${network} Post] 🌟 Discover our new ${campaignTreatment}! ${campaignPromotions}. Expert care tailored for you. Book your consultation today. #Health #ClinicCare #${network}`;
      setCampaignSocialTexts(prev => ({ ...prev, [network]: fallback }));
      return;
    }

    setIsCampaignGenerating(true);
    try {
      const generated = await generateCampaignCopy({
        targetTreatment: campaignTreatment,
        audienceNuance: `${campaignDialect}. Promotions: ${campaignPromotions}`,
        regulatoryRegion: 'Saudi Arabia (PDPL/SDAIA Compliant)',
        mode: 'social-post',
        socialNetwork: network,
        existingCopy: baseText
      });
      setCampaignSocialTexts(prev => ({ ...prev, [network]: generated }));
    } catch (error) {
      setCampaignGenerationError(error instanceof Error ? error.message : 'Cerebras generation failed.');
    } finally {
      setIsCampaignGenerating(false);
    }
  };

  // ─── NEW: Widget State ───────────────────────────────────────────────────────
  const [widgetSubTab, setWidgetSubTab] = useState<'sms' | 'intake' | 'bmi'>('sms');
  const [widgetSmsForm, setWidgetSmsForm] = useState({ name: 'Sophia Loren', phone: '+966 50 123 9922', token: 'CF-TOK-WIDGET-SMS', message: 'I want to query about orthodontics scaling rates and weekend availability.' });
  const [bmiHeight, setBmiHeight] = useState(170);
  const [bmiWeight, setBmiWeight] = useState(70);
  const [bmiResult, setBmiResult] = useState<{ bmi: number; category: string; recommendation: string } | null>(null);

  // Social Networks connections state
  const socialNetworks = [
    { id: 'instagram', name: 'Instagram' },
    { id: 'x', name: 'X' },
    { id: 'snapchat', name: 'Snapchat' },
    { id: 'tiktok', name: 'TikTok' },
    { id: 'whatsapp', name: 'WhatsApp' },
    { id: 'facebook', name: 'Facebook' },
  ];
  const [connections, setConnections] = useState<Record<string, boolean>>(() => ({ instagram: false, x: false, snapchat: false, tiktok: false, whatsapp: false, facebook: false }));
  const [showConfig, setShowConfig] = useState<Record<string, boolean>>(() => ({ instagram: false, x: false, snapchat: false, tiktok: false, whatsapp: false, facebook: false }));

  const renderSocialLogo = (id: string) => {
    const logoMap: Record<string, string> = {
      instagram: instagramLogo,
      x: xLogo,
      snapchat: snapchatLogo,
      tiktok: tiktokLogo,
      whatsapp: whatsappLogo,
      facebook: facebookLogo,
    };

    const src = logoMap[id];
    if (!src) {
      const letter = id.charAt(0).toUpperCase();
      return (
        <svg width={80} height={80} viewBox="0 0 64 64" className="drop-shadow-lg">
          <circle cx="32" cy="32" r="32" fill="#999" />
          <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="32" fill="white">{letter}</text>
        </svg>
      );
    }

    return (
      <img
        src={src}
        alt={`${id} logo`}
        className="w-20 h-20 object-cover rounded-full drop-shadow-lg"
      />
    );
  };

  const socialSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeTab === 'social' && socialSectionRef.current) {
      try {
        socialSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        socialSectionRef.current.focus?.();
      } catch (e) {
        // ignore
      }
    }
  }, [activeTab]);

  // ─── NEW: Handlers ────────────────────────────────────────────────────────────
  const handleSpocReply = () => {
    if (!spocReply.trim() || !activeSpocId) return;
    const replyText = spocReply;
    setSpocLeads(prev => prev.map(l => l.id !== activeSpocId ? l : { ...l, status: 'REPLIED' as const, messages: [...l.messages, { type: 'agent' as const, sender: 'Reception Team', time: new Date().toISOString().replace('T', ' ').substring(0, 16), text: replyText }] }));
    addAuditEntry('Reception', 'DISPATCH SENT', `Secure dispatch reply sent to ${activeSpocDetail?.name}. Message: "${replyText.substring(0, 60)}..."`);
    setSpocReply('');
  };

  const handleMovePipelineLead = (leadId: string, newStage: PipelineLead['stage']) => {
    const lead = pipelineLeads.find(l => l.id === leadId);
    setPipelineLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage } : l));
    if (lead) addAuditEntry('Reception', 'PIPELINE STAGE UPDATED', `Lead "${lead.name}" moved to stage "${newStage}".`);
  };

  const handleWidgetSmsSubmit = () => {
    if (!widgetSmsForm.name || !widgetSmsForm.phone) return;
    const token = widgetSmsForm.token || 'CF-TOK-WIDGET-' + Date.now().toString().slice(-4);
    const newLead: SpocLead = { id: 'spoc_w_' + Date.now(), name: widgetSmsForm.name, token, channel: 'Two-Way SMS', date: new Date().toISOString().replace('T', ' ').substring(0, 16), status: 'NEW', phone: widgetSmsForm.phone, preview: widgetSmsForm.message, messages: [{ type: 'patient', sender: 'Lead Inquirer', time: new Date().toISOString().replace('T', ' ').substring(0, 16), text: widgetSmsForm.message }] };
    setSpocLeads(prev => [newLead, ...prev]);
    addAuditEntry('ClinicFlow AI System', 'LEAD INGESTED', `Widget lead ${widgetSmsForm.name} ingested via SMS anchor widget (Token: ${token}).`);
    setActiveTab('spoc'); setActiveSpocId(newLead.id);
  };

  const handleBmiCalculate = () => {
    const hM = bmiHeight / 100;
    const bmi = Math.round((bmiWeight / (hM * hM)) * 10) / 10;
    let category = ''; let recommendation = '';
    if (bmi < 18.5) { category = 'Underweight'; recommendation = 'Consider nutritional counseling. Our clinic offers holistic wellness packages including dietary guidance before aesthetic procedures.'; }
    else if (bmi < 25) { category = 'Normal Weight ✓'; recommendation = 'Excellent body composition. You are an ideal candidate for most aesthetic procedures including Invisalign, teeth whitening, and facial contouring.'; }
    else if (bmi < 30) { category = 'Overweight'; recommendation = 'Recommended: Non-invasive body sculpting, facial rejuvenation, and dental smile makeovers. Speak to our aesthetic specialist.'; }
    else { category = 'Obese'; recommendation = 'Our specialists recommend a medical consultation prior to aesthetic procedures. Contact us for a personalized treatment plan.'; }
    setBmiResult({ bmi, category, recommendation });
    addAuditEntry('Widget System', 'BMI ASSESSMENT COMPLETED', `BMI assessment completed. Score: ${bmi}, Category: ${category}.`);
  };

  const activeClinicConfig = mockClinics.find(c => c.id === activeClinic) || mockClinics[0];
  const newSpocCount = spocLeads.filter(l => l.status === 'NEW').length;
  const draftPostsCount = scheduledPosts.filter(p => p.status === 'Draft' || p.status === 'Scheduled').length;

  // ─── Sidebar nav button renderer ─────────────────────────────────────────────
  const NavButton = ({ tab, icon: Icon, label, badge, badgeColor = 'slate', extraOnClick }: { tab: DashboardTab; icon: any; label: string; badge?: string | number; badgeColor?: string; extraOnClick?: () => void }) => (
    <button
      onClick={() => { setActiveTab(tab); if (extraOnClick) extraOnClick(); }}
      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold tracking-wide transition-all duration-200 ease-out cursor-pointer hover:translate-x-0.5 ${
        activeTab === tab
          ? 'bg-teal-600/90 text-white shadow-md shadow-teal-500/10 border border-teal-500/20'
          : 'text-slate-350 hover:bg-white/5 hover:text-white border border-transparent'
      }`}
    >
      <span className="flex items-center gap-2.5">
        <Icon className="w-4 h-4 shrink-0" />
        {label}
      </span>
      {badge !== undefined && (
        <span className={`px-1.5 py-0.5 text-[8.5px] font-mono rounded font-bold ${
          activeTab === tab
            ? 'bg-teal-700 text-white'
            : badgeColor === 'amber'
            ? 'bg-amber-500/20 text-amber-300'
            : badgeColor === 'emerald'
            ? 'bg-emerald-500/15 text-emerald-300'
            : 'bg-slate-800 text-slate-400'
        }`}>
          {badge}
        </span>
      )}
    </button>
  );



  return (
    <div id="crm-layout-root" className={`min-h-screen flex flex-col font-sans transition-all duration-200 ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>

      

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="crystal-header shrink-0 sticky top-0 z-40 transition-all duration-200">
        <div className="max-w-full px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">

          <button type="button" onClick={onExitDemo} className="flex flex-col text-left font-display hover:opacity-80 transition-opacity cursor-pointer shrink-0">
            <span className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-sky-500">ClinicFlow</span>
            <span className={`text-[11px] font-medium leading-tight ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>B2C Clinic OS</span>
          </button>

          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border font-semibold hidden sm:inline shrink-0 ${theme === 'dark' ? 'bg-teal-900/60 text-teal-300 border-teal-700/50' : 'bg-teal-50 text-teal-700 border-teal-200'}`}>
            DEMO INTERACTIVE WORKSPACE
          </span>

          <div className="flex items-center gap-2 ml-auto flex-wrap justify-end">
            {toggleTheme && (
              <button type="button" onClick={toggleTheme} aria-label="Toggle theme"
                className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold shrink-0 ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-teal-600" />}
                <span className="hidden md:inline">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            )}

            {/* Active Practice Wing selector */}
            <div className={`flex items-center gap-2 border rounded-lg px-3 py-1.5 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <span className="text-[10px] text-slate-500 hidden lg:inline font-medium whitespace-nowrap">Active Practice Wing:</span>
              <select
                value={activeClinic}
                onChange={e => setActiveClinic(e.target.value)}
                className={`border-0 bg-transparent text-xs focus:outline-none cursor-pointer font-semibold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}
              >
                {mockClinics.map(c => (
                  <option key={c.id} value={c.id}>{c.logo} {c.name}</option>
                ))}
              </select>
            </div>

            {/* Role selector (small) */}
            <div className={`flex items-center gap-2 border rounded-lg px-3 py-1.5 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <span className="text-[10px] text-slate-500 hidden lg:inline font-medium">Demo Role:</span>
              <select value={activeRole} onChange={e => handleRoleChange(e.target.value as DemoRole)} className={`border-0 bg-transparent text-xs focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>
                {demoRoles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>

            <button type="button" onClick={() => setActiveTab('help')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${activeTab === 'help' ? 'bg-teal-600 border-teal-600 text-white' : theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'}`}>
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Help</span>
            </button>

            <button onClick={onExitDemo} className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0">
              ← Back to Slide Deck
            </button>
          </div>
        </div>
      </header>

      {/* ── Main workspace ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col lg:flex-row relative overflow-hidden">

        {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
        <nav className="crystal-sidebar w-full lg:w-64 shrink-0 p-4 flex flex-col gap-4 text-slate-300 overflow-y-auto z-10">

          {/* MY DASHBOARD */}
          <div className="space-y-1">
            <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-widest block px-2.5 mb-2">My Dashboard</span>
            <NavButton tab="analytics" icon={Calendar} label="Appointments" badge={appointments.length} />
            <NavButton tab="patients" icon={Users} label="My Patients" badge={patients.length} />
            <NavButton tab="intake" icon={Clipboard} label="Patient Self-Intake Form" badge="FORM" badgeColor="emerald" />
          </div>

          {/* PATIENT ACQUISITION */}
          <div className="space-y-1 border-t border-slate-800/70 pt-4">
            <span className="text-[9.5px] font-bold text-slate-500 uppercase tracking-widest block px-2.5 mb-2">Patient Acquisition</span>
            <NavButton tab="spoc" icon={MessageSquare} label="My Leads" badge={newSpocCount > 0 ? `${newSpocCount} New` : spocLeads.length} badgeColor={newSpocCount > 0 ? 'amber' : 'slate'} />
            <NavButton tab="campaigns" icon={Sparkles} label="Create Campaigns" badge={`${draftPostsCount} Drafts`} badgeColor="emerald" />
            <NavButton tab="social" icon={Share2} label="Social Network Connections" badge="Manage" />
            <NavButton tab="pipeline" icon={BarChart2} label="PDPL Leads Pipeline" badge={`${pipelineLeads.length} Leads`} />
            <NavButton tab="widgets" icon={Globe} label="Drop-In Widgets" badge="3 Previews" />
            <NavButton tab="audit" icon={ShieldCheck} label="SDAIA Compliance Log" badge="Live" badgeColor="emerald" />
          </div>

          {/* Compliance box */}
          <div className={`p-3.5 rounded-2xl border text-[10px] space-y-1 mt-2 crystal-badge ${theme === 'dark' ? 'bg-slate-800/70 border-slate-700/60' : 'bg-slate-100 border-slate-200'}`}>
            <div className={`font-semibold flex items-center gap-1.5 ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>
              <ShieldCheck className={`w-3 h-3 ${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`} />
              Saudi PDPL Compliant
            </div>
            <p className={`font-medium leading-relaxed ${theme === 'dark' ? 'text-slate-100' : 'text-slate-700'}`}>Patient names, numbers, and clinical files are securely segmented at Riyadh data clusters.</p>
          </div>
        </nav>

        {/* ── Content Pane ─────────────────────────────────────────────────────── */}
        <main className={`flex-1 overflow-y-auto p-6 lg:p-8 transition-colors duration-200 relative ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}>
          {/* Ambient Glowing Orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            <div className="crystal-orb w-96 h-96 -top-20 -left-20 bg-teal-500/10 dark:bg-teal-500/5" />
            <div className="crystal-orb w-80 h-80 top-1/2 right-10 bg-cyan-500/10 dark:bg-cyan-500/5" style={{ animationDelay: '-5s' }} />
          </div>

          {/* Role context bar */}
          {activeTab !== 'help' && (
            <div className={`mb-6 rounded-2xl border p-4 shadow-sm relative z-10 crystal-panel ${theme === 'dark' ? 'border-teal-800/50' : 'border-teal-100 bg-teal-50/80'}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className={`text-[10px] font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-teal-400' : 'text-teal-700'}`}>Current demo role</div>
                  <div className={`mt-1 text-sm font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>{selectedRole.label}</div>
                  <p className={`mt-1 text-xs leading-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{selectedRole.summary}</p>
                </div>
                <button type="button" onClick={() => setActiveTab('help')} className={`inline-flex items-center justify-center gap-2 self-start rounded-xl px-4 py-2 text-xs font-bold ring-1 hover:bg-teal-600 hover:text-white transition-colors ${theme === 'dark' ? 'bg-slate-800 text-teal-300 ring-teal-700 hover:ring-teal-600' : 'bg-white text-teal-700 ring-teal-100'}`}>
                  <HelpCircle className="h-4 w-4" />
                  What is this screen?
                </button>
              </div>
            </div>
          )}

          {/* ── PLATFORM OVERVIEW ─────────────────────────────────────────────── */}
          {activeTab === 'platform' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>ClinicFlow Platform Sections</h2>
                  <p className={`max-w-3xl text-xs font-normal leading-5 mt-1 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>The operating layers that turn social attention into confirmed clinic revenue, with each section color-coded by ownership and workflow.</p>
                </div>
              </div>
              <div className="grid gap-4 xl:grid-cols-3">
                {([
                  ['SPOC Lead Feed', 'Single point of conversion consolidating WhatsApp, web form, SMS and GBP leads into one unified feed.', 'Reception', 'bg-emerald-50 border-emerald-200 text-emerald-700', 'bg-emerald-950/40 border-emerald-700/40 text-emerald-400'],
                  ['HITL Campaigns Engine', 'Human-in-the-loop AI campaign drafting with doctor approval before any content publishes.', 'Doctor', 'bg-sky-50 border-sky-200 text-sky-700', 'bg-sky-950/40 border-sky-700/40 text-sky-400'],
                  ['PDPL Leads Pipeline', 'AES-256 encrypted Kanban pipeline tracking leads from inquiry to converted active patients.', 'Operations', 'bg-indigo-50 border-indigo-200 text-indigo-700', 'bg-indigo-950/40 border-indigo-700/40 text-indigo-400'],
                  ['Appointments Scheduler', 'Convert qualified leads into scheduled visits with automated reminders and confirmation logs.', 'Reception', 'bg-amber-50 border-amber-200 text-amber-700', 'bg-amber-950/40 border-amber-700/40 text-amber-400'],
                  ['Patient Self-Intake', 'Collect consent, symptoms, visit goals, and preparation notes before arrival.', 'Nurse', 'bg-rose-50 border-rose-200 text-rose-700', 'bg-rose-950/40 border-rose-700/40 text-rose-400'],
                  ['Revenue Attribution', 'Connect channel, campaign, appointment, and payment data for accounts review.', 'Accounts', 'bg-violet-50 border-violet-200 text-violet-700', 'bg-violet-950/40 border-violet-700/40 text-violet-400'],
                  ['Automation Triggers', 'Send follow-ups after missed calls, completed visits, or inactive patient windows.', 'Marketing', 'bg-cyan-50 border-cyan-200 text-cyan-700', 'bg-cyan-950/40 border-cyan-700/40 text-cyan-400'],
                  ['Drop-In Widgets & API', 'Embed intake, chat, and lead forms while exposing controlled integration endpoints.', 'Technical', 'bg-teal-50 border-teal-200 text-teal-700', 'bg-teal-950/40 border-teal-700/40 text-teal-400'],
                  ['SDAIA Compliance Log', 'Immutable activity log monitoring database modifications, user views, and campaign launches.', 'Compliance', 'bg-slate-100 border-slate-300 text-slate-700', 'bg-slate-800/60 border-slate-600/40 text-slate-400'],
                ] as [string, string, string, string, string][]).map(([name, description, owner, lightClass, darkClass]) => (
                  <section key={name} className={`rounded-2xl border p-5 shadow-sm ${theme === 'dark' ? darkClass : lightClass}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className={`text-sm font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>{name}</h3>
                        <p className={`mt-2 text-xs leading-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{description}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${theme === 'dark' ? 'bg-black/30 text-current' : 'bg-white/70'}`}>{owner}</span>
                    </div>
                  </section>
                ))}
              </div>
            </div>
          )}

          {/* ── APPOINTMENTS & ANALYTICS ──────────────────────────────────────── */}
          {activeTab === 'analytics' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Clinic Math & Booking Scheduler</h2>
                  <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Real-time mock analytics showing total revenue generated per patient and active scheduler calendar lists.</p>
                </div>
                <button onClick={() => setShowAddApptModal(true)} className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start hover:scale-[1.01] cursor-pointer">
                  <Plus className="w-4 h-4" /> Schedules New Live Appointment
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Accumulated Patient Revenue', value: `${totalClinicRevenue.toLocaleString()} SAR`, sub: '100% Patient File-linked Revenue', icon: CreditCard, color: 'text-teal-600' },
                  { label: 'Registered Social Patient Files', value: `${patients.length} Clients`, sub: 'Unified Facebook & WhatsApp dossiers', icon: Users, color: 'text-teal-600' },
                  { label: 'Lead-to-Booking AI Rate', value: '74.2%', sub: 'Industry mean: 35.8% max', icon: Sparkles, color: 'text-teal-600' },
                  { label: 'Automatic Intake Consent Status', value: '100% Secure', sub: 'Saudi PDPL Local Database Compliant', icon: ShieldCheck, color: 'text-slate-900' },
                ].map(card => (
                  <div key={card.label} className={`p-5 rounded-2xl shadow-sm space-y-1.5 relative overflow-hidden border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <span className={`text-xs font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>{card.label}</span>
                    <div className={`text-3xl font-extrabold font-display ${theme === 'dark' ? card.color === 'text-slate-900' ? 'text-white' : card.color : card.color}`}>{card.value}</div>
                    <div className={`text-[10px] font-mono tracking-wide mt-1 font-semibold ${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}>{card.sub}</div>
                    <card.icon className="absolute top-4 right-4 text-teal-600/5 w-8 h-8" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className={`p-6 rounded-2xl shadow-sm lg:col-span-1 space-y-4 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <h3 className={`text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 border-b pb-3 ${theme === 'dark' ? 'text-slate-300 border-slate-800' : 'text-slate-800 border-slate-100'}`}>
                    <Star className="w-4 h-4 text-amber-500" /> Top Patients (SAR Revenue)
                  </h3>
                  <div className="space-y-3">
                    {patients.map((p, idx) => (
                      <div key={p.id} onClick={() => { setSelectedPatientId(p.id); setActiveTab('patients'); }}
                        className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all border ${theme === 'dark' ? 'bg-slate-800 border-slate-700 hover:border-slate-600' : 'bg-slate-50/75 border-slate-100 hover:bg-slate-100 hover:border-slate-200'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`text-[11px] font-mono font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>#{idx + 1}</div>
                          <div>
                            <div className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{p.demographics.name}</div>
                            <div className={`text-[9px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Fav: {p.favoriteServices[0]}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-teal-600">{p.totalPayments.toLocaleString()} SAR</div>
                          <div className={`text-[9px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{p.visitsCount} visits</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`p-6 rounded-2xl shadow-sm lg:col-span-2 space-y-4 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <div className={`flex items-center justify-between border-b pb-3 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                    <h3 className={`text-sm font-bold uppercase tracking-wider font-mono flex items-center gap-1.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-800'}`}><Calendar className="w-4 h-4 text-teal-600" /> Live Appointment Register</h3>
                    <span className="text-[10px] font-mono text-teal-600 font-bold uppercase tracking-widest bg-teal-50 px-2.5 py-0.5 rounded">Upcoming Weeks</span>
                  </div>
                  <div className="space-y-3">
                    {appointments.map(app => (
                      <div key={app.id} className={`p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50/50 border-slate-100'}`}>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{app.patientName}</span>
                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-md border ${theme === 'dark' ? 'bg-slate-900 text-slate-400 border-slate-700' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{app.patientWhatsapp}</span>
                          </div>
                          <div className={`text-[11px] flex items-center gap-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                            <span>Service: <strong className="font-semibold text-teal-600">{app.service}</strong></span>
                            <span className="text-slate-300">•</span>
                            <span>Doctor: <strong className={`font-normal ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{app.practitioner}</strong></span>
                          </div>
                          {app.assignedRoom && <div className={`text-[9px] font-mono ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Room: {app.assignedRoom}</div>}
                        </div>
                        <div className="flex items-center gap-4 self-end sm:self-center">
                          <div className="text-right">
                            <div className={`text-xs font-semibold flex items-center gap-1 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}><Clock className="w-3 h-3 text-slate-400" />{app.date} @ {app.time}</div>
                            <span className={`text-[9px] font-mono uppercase tracking-wider font-semibold ${app.status === 'Confirmed' ? 'text-emerald-500' : 'text-amber-500 font-bold'}`}>{app.status === 'Confirmed' ? 'Confirmed ✓' : 'Pending AI Confirm ✦'}</span>
                          </div>
                          {app.status !== 'Confirmed' ? (
                            <button onClick={() => handleConfirmAppointment(app.id)} className="px-3 py-1.5 bg-teal-50 hover:bg-teal-600 text-teal-600 hover:text-white border border-teal-100 font-bold rounded text-xs transition-colors cursor-pointer">Approve Booking</button>
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center"><Check className="w-4 h-4" /></div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── MY PATIENTS CRM ───────────────────────────────────────────────── */}
          {activeTab === 'patients' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Social CRM Core</h2>
                  <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Demographics logs, visits, payments, and 100% of WhatsApp and Facebook interactions tracked chronologically.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowAddPatientModal(true)} className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 self-start cursor-pointer">
                    <UserPlus className="w-4 h-4" /> Add Patient File
                  </button>
                  <button onClick={() => { setFhirImportText(''); setFhirImportError(null); setFhirImportSuccess(false); setShowFhirImportModal(true); }} className={`px-4 py-2.5 border font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 self-start cursor-pointer ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-teal-400' : 'bg-white hover:bg-slate-50 border-slate-200 text-teal-700'}`}>
                    <PlugZap className="w-4 h-4" /> Import FHIR JSON
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className={`lg:col-span-4 rounded-2xl p-4 shadow-sm space-y-4 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <div className="relative">
                    <Search className="absolute inset-y-0 left-3 flex items-center text-slate-400 w-4 h-4 my-auto" />
                    <input type="text" placeholder="Search patient file..." value={patientSearch} onChange={e => setPatientSearch(e.target.value)} className={`w-full pl-9 pr-4 py-2 text-xs rounded-xl focus:outline-none ${theme === 'dark' ? 'bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-400' : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-teal-500'}`} />
                  </div>
                  <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                    {filteredPatients.map(p => {
                      const sel = p.id === selectedPatientId;
                      return (
                        <div key={p.id} onClick={() => setSelectedPatientId(p.id)} className={`p-3 rounded-xl text-left transition-all cursor-pointer border ${sel ? `${theme === 'dark' ? 'bg-teal-500/10 border-teal-400/20 text-teal-200' : 'bg-teal-50 border-teal-200 text-teal-950'} shadow-sm` : `${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600' : 'bg-slate-50/50 border-slate-100 hover:border-slate-200 text-slate-700'}`}`}>
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold font-display ${theme === 'dark' ? 'text-slate-100' : 'text-slate-950'}`}>{p.demographics.name}</span>
                            <span className="text-[10px] font-mono text-teal-600 font-bold">{p.totalPayments.toLocaleString()} SAR</span>
                          </div>
                          <p className={`text-[10px] mt-1 font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{p.demographics.whatsapp}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-[8px] uppercase font-mono px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 text-slate-400' : 'bg-white border border-slate-200/60 text-slate-500'}`}>{p.visitsCount} Visited</span>
                            <span className={`text-[8px] uppercase font-mono px-1.5 py-0.5 rounded ${theme === 'dark' ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{p.demographics.city}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className={`lg:col-span-8 rounded-2xl p-6 shadow-sm space-y-6 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  {selectedPatient ? (
                    <>
                      {isEditingInfo ? (
                        <form onSubmit={handleSaveDemographics} className="space-y-4 p-5 bg-teal-50/40 border border-teal-100 rounded-2xl text-xs">
                          <h4 className={`text-sm font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Edit Patient Profile (360 File)</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Full Name</label><input type="text" required value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400" /></div>
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Age</label><input type="number" required value={editForm.age} onChange={e => setEditForm({ ...editForm, age: Number(e.target.value) })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400" /></div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Gender</label><select value={editForm.gender} onChange={e => setEditForm({ ...editForm, gender: e.target.value as any })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"><option value="Female">Female</option><option value="Male">Male</option></select></div>
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">WhatsApp</label><input type="text" required value={editForm.whatsapp} onChange={e => setEditForm({ ...editForm, whatsapp: e.target.value })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400" /></div>
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">City</label><select value={editForm.city} onChange={e => setEditForm({ ...editForm, city: e.target.value as any })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none cursor-pointer"><option>Riyadh</option><option>Jeddah</option><option>Dammam</option><option>Khobar</option><option>Mecca</option></select></div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Email Address</label><input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400" /></div>
                            <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Intended Services (Comma Separated)</label><input type="text" value={editForm.favoriteServicesInput} onChange={e => setEditForm({ ...editForm, favoriteServicesInput: e.target.value })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400" /></div>
                          </div>
                          <div><label className="block text-slate-500 uppercase tracking-widest text-[9px] mb-1 font-semibold">Clinical & Social Notes</label><textarea rows={2} value={editForm.notes} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-teal-400 h-14 resize-none" /></div>
                          <div className="flex items-center justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setIsEditingInfo(false)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold cursor-pointer">Cancel</button>
                            <button type="submit" className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer">Save File</button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b gap-4 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center font-bold text-lg font-display uppercase">{selectedPatient.demographics.name.substring(0, 2)}</div>
                              <div>
                                <h3 className={`text-lg font-bold font-display mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{selectedPatient.demographics.name}</h3>
                                <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                  <span>Age: <strong className={`font-semibold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{selectedPatient.demographics.age}</strong></span>
                                  <span>•</span><span>City: <strong className={`font-semibold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{selectedPatient.demographics.city}</strong></span>
                                  <span>•</span><span>Service: <strong className="text-teal-600 font-semibold">{selectedPatient.favoriteServices.join(', ')}</strong></span>
                                </div>
                              </div>
                            </div>
                            <div className={`text-left sm:text-right p-3 rounded-xl border shrink-0 w-full sm:w-auto ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                              <div className={`text-[10px] uppercase font-mono tracking-wider font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>Total Revenue Generated</div>
                              <div className="text-xl font-bold text-teal-600 font-display">{selectedPatient.totalPayments.toLocaleString()} SAR</div>
                            </div>
                          </div>
                          <div className={`flex flex-wrap items-center gap-2.5 p-3 rounded-xl border text-xs ${theme === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50/50 border-slate-150/60'}`}>
                            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mr-2 shrink-0">Admin Actions:</span>
                            <button onClick={startEditingInfo} className={`px-3 py-1.5 border font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}><User className="w-3.5 h-3.5 text-teal-600" />Update Demographics</button>
                            <button onClick={() => { setNewVisitData({ service: '', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500, notes: '' }); setShowLogVisitModal(true); }} className={`px-3 py-1.5 border font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}><CreditCard className="w-3.5 h-3.5 text-emerald-500" />Log Visit & Invoice</button>
                            <button onClick={() => { setNewInteractionData({ type: 'incoming', channel: 'WhatsApp', description: '', campaignName: '' }); setShowLogInteractionModal(true); }} className={`px-3 py-1.5 border font-bold rounded-lg text-[10.5px] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}><MessageCircle className="w-3.5 h-3.5 text-sky-500" />Log Communication</button>
                          </div>
                        </>
                      )}

                      <div className={`flex items-center gap-2 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'} mb-4`}>
                        <button type="button" onClick={() => setPatientDetailSubTab('timeline')} className={`px-4 py-2 text-xs font-bold border-b-2 transition-all -mb-px cursor-pointer ${patientDetailSubTab === 'timeline' ? 'border-teal-500 text-teal-500' : `border-transparent ${theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`}`}>Timeline & Consultations</button>
                        <button type="button" onClick={() => setPatientDetailSubTab('fhir')} className={`px-4 py-2 text-xs font-bold border-b-2 transition-all -mb-px cursor-pointer ${patientDetailSubTab === 'fhir' ? 'border-teal-500 text-teal-500' : `border-transparent ${theme === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`}`}>HL7 FHIR standard (R4)</button>
                      </div>

                      {patientDetailSubTab === 'fhir' ? (
                        <div className="space-y-4 animate-fade-in text-xs">
                          {/* FHIR Header / Context */}
                          <div className={`p-4 rounded-2xl border text-xs space-y-2 ${theme === 'dark' ? 'bg-teal-950/20 border-teal-900/40 text-teal-300' : 'bg-teal-50/50 border-teal-100 text-teal-800'}`}>
                            <div className="flex items-center gap-2 font-bold font-display">
                              <ShieldCheck className="w-4 h-4 text-teal-500 animate-pulse" />
                              HL7 FHIR R4 Compliant Resource Model
                            </div>
                            <p className="leading-relaxed text-[11px]">
                              This view shows a live, dynamically mapped HL7 FHIR representation of the client's electronic health record. Perfect for NPHIES integration and Seha system alignment.
                            </p>
                          </div>

                          {/* FHIR Sub-Resource selector */}
                          <div className="flex gap-2">
                            {(['Patient', 'Appointments', 'Encounters'] as const).map(resType => {
                              const active = fhirResourceToShow === resType;
                              return (
                                <button
                                  key={resType}
                                  type="button"
                                  onClick={() => setFhirResourceToShow(resType)}
                                  className={`px-3 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer border ${
                                    active
                                      ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                                      : theme === 'dark'
                                      ? 'bg-slate-800 border-slate-700 text-slate-350 hover:bg-slate-700'
                                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  {resType} Resource
                                </button>
                              );
                            })}
                          </div>

                          {/* Schema validation report */}
                          <div className={`p-3.5 rounded-xl border space-y-2 text-[11px] ${theme === 'dark' ? 'bg-slate-800/65 border-slate-750' : 'bg-slate-50 border-slate-200'}`}>
                            <div className="font-bold flex items-center gap-1.5 text-xs"><Activity className="w-3.5 h-3.5 text-teal-500" /> FHIR Standard Validation Status</div>
                            <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                              <div className="flex items-center gap-1.5 text-emerald-500 font-semibold"><Check className="w-3.5 h-3.5 text-emerald-500" /> resourceType: Valid</div>
                              <div className="flex items-center gap-1.5 text-emerald-500 font-semibold"><Check className="w-3.5 h-3.5 text-emerald-500" /> id: Valid ({selectedPatient.id})</div>
                              <div className="flex items-center gap-1.5 text-emerald-500 font-semibold"><Check className="w-3.5 h-3.5 text-emerald-500" /> demographics: Mapped</div>
                              <div className="flex items-center gap-1.5 text-emerald-500 font-semibold"><Check className="w-3.5 h-3.5 text-emerald-500" /> tenant context: {activeClinic}</div>
                            </div>
                          </div>

                          {/* JSON Code Area */}
                          <div className="relative">
                            <pre className={`text-[10px] p-4 rounded-xl font-mono leading-relaxed overflow-x-auto h-72 border max-w-full ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-emerald-400' : 'bg-slate-900 border-slate-950 text-emerald-400'}`}>
                              {JSON.stringify(
                                fhirResourceToShow === 'Patient'
                                  ? convertToFHIRPatient(selectedPatient)
                                  : fhirResourceToShow === 'Appointments'
                                  ? appointments
                                      .filter(a => a.patientId === selectedPatient.id)
                                      .map(a => convertToFHIRAppointment(a, selectedPatient.demographics.name))
                                  : selectedPatient.visits.map(v => convertToFHIREncounter(v, selectedPatient.id, selectedPatient.demographics.name)),
                                null,
                                2
                              )}
                            </pre>
                            <button
                              type="button"
                              onClick={() => {
                                const payload = fhirResourceToShow === 'Patient'
                                  ? convertToFHIRPatient(selectedPatient)
                                  : fhirResourceToShow === 'Appointments'
                                  ? appointments
                                      .filter(a => a.patientId === selectedPatient.id)
                                      .map(a => convertToFHIRAppointment(a, selectedPatient.demographics.name))
                                  : selectedPatient.visits.map(v => convertToFHIREncounter(v, selectedPatient.id, selectedPatient.demographics.name));
                                navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
                                setTriggerLogMessages(prev => [`System: Copied FHIR ${fhirResourceToShow} resource JSON for ${selectedPatient.demographics.name}.`, ...prev]);
                              }}
                              className="absolute top-2 right-2 px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[9px] font-bold transition-all cursor-pointer shadow-sm"
                            >
                              Copy JSON
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className={`p-4 rounded-xl space-y-1 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                            <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>Social CRM Notes & Profile:</span>
                            <p className={`text-xs leading-relaxed font-normal ${theme === 'dark' ? 'text-slate-200' : 'text-slate-650'}`}>{selectedPatient.demographics.notes || 'No special consultation notes. Registered via Facebook/TikTok campaigns.'}</p>
                          </div>
                      <div>
                        <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block mb-2.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>Visited Treatments & Invoices:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedPatient.visits.map(v => (
                            <div key={v.id} className={`p-3 rounded-xl space-y-1 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                              <div className="flex items-center justify-between text-xs"><span className="font-bold text-teal-600">{v.service}</span><span className={`font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>{v.date}</span></div>
                              <p className={`text-[10px] font-mono ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Clinician: {v.practitioner}</p>
                              <div className={`flex items-center justify-between pt-1 border-t text-[10px] ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200/50'}`}>
                                <span className={`truncate max-w-[150px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{v.notes || 'Diagnostic treatment completed.'}</span>
                                <span className={`font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>{v.cost} SAR</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-mono uppercase tracking-widest font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>Social Interactions History Log:</span>
                          <span className={`text-[9px] font-mono uppercase ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Incoming: {selectedPatient.interactions.filter(i => i.type === 'incoming').length} | Outgoing: {selectedPatient.interactions.filter(i => i.type === 'outgoing').length}</span>
                        </div>
                        <div className={`p-3 rounded-xl flex gap-3 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                          <input type="text" placeholder="Simulate incoming WhatsApp text (e.g. 'Can I change my slot to 6 PM tomorrow?')" value={simulatedPatientText} onChange={e => setSimulatedPatientText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') handleSimulateInteraction('incoming', selectedPatient.id); }} className={`flex-1 rounded-xl px-3 py-2 text-xs placeholder-slate-400 focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 text-slate-100 focus:border-teal-600' : 'bg-white border border-slate-200 text-slate-800 focus:border-teal-600'}`} />
                          <button onClick={() => handleSimulateInteraction('incoming', selectedPatient.id)} className="px-3.5 py-2 bg-teal-600 text-white text-xs font-bold rounded-xl hover:bg-teal-700 transition-all cursor-pointer">Simulate Text</button>
                        </div>
                        <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                          {selectedPatient.interactions.map(int => {
                            const isIn = int.type === 'incoming';
                            return (
                              <div key={int.id} className={`flex gap-3 text-xs p-3 rounded-xl border leading-relaxed ${isIn ? `${theme === 'dark' ? 'bg-slate-800 border-slate-700 mr-8' : 'bg-slate-50 border-slate-100 mr-8'}` : `${theme === 'dark' ? 'bg-teal-900/20 border-teal-800/40 ml-8' : 'bg-teal-50/20 border-teal-100/40 ml-8'}`}`}>
                                <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold uppercase ${isIn ? 'bg-teal-50 border border-teal-100 text-teal-600' : 'bg-emerald-50 border border-emerald-100 text-emerald-600'}`}>{isIn ? (int.channel === 'WhatsApp' ? 'WA' : 'FB') : '🤖'}</div>
                                <div className="space-y-1 flex-1">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className={`font-bold ${isIn ? 'text-teal-600' : 'text-emerald-600'}`}>{isIn ? `Lead via ${int.channel}` : 'ClinicFlow System Response'}</span>
                                    <span className={`font-mono ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{int.date}</span>
                                  </div>
                                  <p className={`font-normal ${theme === 'dark' ? 'text-slate-200' : 'text-slate-650'}`}>{int.description}</p>
                                  {int.campaignName && <span className={`inline-block text-[8.5px] font-mono px-1.5 py-0.5 rounded border ${theme === 'dark' ? 'bg-slate-900 text-slate-400 border-slate-700' : 'bg-white text-slate-550 border-slate-200'}`}>Campaign: {int.campaignName}</span>}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                    </>
                  ) : (
                    <div className="text-center py-16 text-slate-400"><AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />Select a patient dossier on the left sidebar to view their full clinical interactions record.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── SPOC UNIFIED OMNI-CHANNEL FEED ───────────────────────────────── */}
          {activeTab === 'spoc' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>SPOC Unified Omni-Channel Feed</h2>
                  <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Single Point of Conversion feed consolidating leads from Web Forms, Two-Way SMS, Google Business Profile (GBP), and Meta DMs.</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-900/40 border border-teal-700/40 rounded-full text-[10px] font-mono font-bold text-teal-400">
                  <Activity className="w-3 h-3 animate-pulse" /> {newSpocCount} NEW LEADS
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
                {/* Left: Lead list */}
                <div className={`rounded-2xl p-5 shadow-sm space-y-4 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <div className={`text-[9.5px] font-bold uppercase tracking-widest pb-2 border-b ${theme === 'dark' ? 'text-slate-500 border-slate-800' : 'text-slate-400 border-slate-100'}`}>ACTIVE CONVERSION INGESTION FEED</div>
                  <div className="space-y-3">
                    {spocLeads.map(lead => {
                      const channelColors: Record<string, string> = { 'Web Form': 'text-teal-400 bg-teal-900/40 border-teal-700/40', 'Two-Way SMS': 'text-slate-400 bg-slate-800 border-slate-700', 'Google Business Profile': 'text-blue-400 bg-blue-900/30 border-blue-700/40' };
                      const lightChannelColors: Record<string, string> = { 'Web Form': 'text-teal-700 bg-teal-50 border-teal-200', 'Two-Way SMS': 'text-slate-600 bg-slate-100 border-slate-200', 'Google Business Profile': 'text-blue-700 bg-blue-50 border-blue-200' };
                      return (
                        <div key={lead.id} onClick={() => setActiveSpocId(lead.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all ${activeSpocId === lead.id ? 'border-teal-500 bg-teal-900/20' : theme === 'dark' ? 'border-slate-700 bg-slate-800/50 hover:border-slate-600' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`font-bold text-sm ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{lead.name}</span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border ${theme === 'dark' ? channelColors[lead.channel] || channelColors['Two-Way SMS'] : lightChannelColors[lead.channel] || lightChannelColors['Two-Way SMS']}`}>{lead.channel}</span>
                          </div>
                          <div className={`text-[10px] font-mono mb-1.5 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{lead.token}</div>
                          <p className={`text-xs italic line-clamp-2 mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>"{lead.preview}"</p>
                          <div className="flex items-center justify-between">
                            <span className={`text-[9px] font-mono ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>{lead.date}</span>
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${lead.status === 'NEW' ? 'bg-amber-900/40 text-amber-300 border border-amber-700/40' : 'bg-emerald-900/30 text-emerald-400 border border-emerald-700/40'}`}>{lead.status}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Right: Chat detail */}
                {activeSpocDetail ? (
                  <div className={`rounded-2xl shadow-sm flex flex-col border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <div className={`p-5 border-b flex items-start justify-between ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                      <div>
                        <h3 className={`text-lg font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{activeSpocDetail.name}</h3>
                        <div className={`text-[10px] font-mono mt-0.5 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Secure Token: {activeSpocDetail.token} • Channel: {activeSpocDetail.channel}</div>
                      </div>
                      <div className="text-right">
                        <div className={`text-[9px] font-mono ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Mobile telemetry</div>
                        <div className={`text-sm font-mono font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{activeSpocDetail.phone}</div>
                      </div>
                    </div>
                    <div className="flex-1 p-5 space-y-3 overflow-y-auto min-h-[240px] max-h-[380px]">
                      {activeSpocDetail.messages.map((msg, i) => (
                        <div key={i} className={`p-4 rounded-xl text-xs ${msg.type === 'system' ? `${theme === 'dark' ? 'bg-amber-900/20 border border-amber-700/30 text-amber-300' : 'bg-amber-100 border border-amber-300 text-amber-800'} font-mono` : msg.type === 'patient' ? `${theme === 'dark' ? 'bg-slate-800 border border-slate-700 text-slate-200' : 'bg-slate-100 border border-slate-200 text-slate-800'}` : `${theme === 'dark' ? 'bg-teal-900/30 border border-teal-700/40 text-teal-200' : 'bg-teal-50 border border-teal-100 text-teal-800'}`}`}>
                          {msg.type !== 'system' && (
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-bold text-[10px]">{msg.sender}</span>
                              <span className={`font-mono text-[9px] opacity-70 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{msg.time}</span>
                            </div>
                          )}
                          {msg.text}
                        </div>
                      ))}
                    </div>
                    <div className={`p-5 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-[9px] font-mono font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>SECURE OUTGOING DISPATCH RESPONSE</span>
                        <select className={`text-[10px] px-3 py-1.5 rounded-lg border font-mono cursor-pointer focus:outline-none ${theme === 'dark' ? 'bg-slate-800 text-slate-300 border-slate-700' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                          <option>Insert PDPL Response Templates...</option>
                          <option>General Inquiry Response</option>
                          <option>Appointment Confirmation</option>
                          <option>Insurance Coverage Reply</option>
                          <option>Pricing Package Details</option>
                        </select>
                      </div>
                      <div className="flex gap-3">
                        <textarea value={spocReply} onChange={e => setSpocReply(e.target.value)} placeholder="Write reply... (Will log audit trail, update status, and transmit securely)" onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSpocReply(); } }} className={`flex-1 rounded-xl px-4 py-3 text-xs focus:outline-none resize-none h-16 font-mono ${theme === 'dark' ? 'bg-slate-800 text-slate-100 placeholder-slate-500 border border-slate-700 focus:border-teal-500' : 'bg-slate-50 text-slate-800 placeholder-slate-500 border border-slate-300 focus:border-teal-500'}`} />
                        <button onClick={handleSpocReply} className="px-4 self-end bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors p-3 cursor-pointer">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={`rounded-2xl border flex items-center justify-center p-16 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <div className="text-center text-slate-500"><MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-700" /><p className="text-xs">Select a lead to view the conversation.</p></div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── HITL AI CAMPAIGNS ENGINE ──────────────────────────────────────── */}
          {activeTab === 'campaigns' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>HITL AI Campaigns Engine</h2>
                <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Human-in-the-Loop AI campaign drafting engine. Every post requires doctor/medical review before publishing.</p>
              </div>
              {/* Sub-tabs */}
              <div className={`flex items-center gap-0 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
                {[
                  { key: 'copywriter', label: 'AI Copywriter & Editor' },
                  { key: 'review', label: 'POST FOR REVIEW' },
                  { key: 'calendar', label: 'Scheduled Posts Calendar' },
                  { key: 'triggers', label: 'Automated Trigger Rules' },
                ].map(t => (
                  <button key={t.key} onClick={() => setCampaignSubTab(t.key as any)}
                    className={`px-5 py-3 text-[10.5px] font-bold tracking-wider uppercase font-mono border-b-2 transition-all -mb-px cursor-pointer ${campaignSubTab === t.key ? 'border-teal-500 text-teal-500' : `border-transparent ${theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}`}>
                    {t.label}
                  </button>
                ))}
              </div>

              {/* AI Copywriter */}
              {campaignSubTab === 'copywriter' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={`rounded-2xl p-6 shadow-sm space-y-5 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <h3 className={`text-[10px] font-bold uppercase tracking-widest border-b pb-3 ${theme === 'dark' ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'}`}>GENERATION CONFIGURATIONS</h3>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Target Campaign Draft</label>
                        <select value={selectedCampaignDraft} onChange={e => setSelectedCampaignDraft(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 focus:outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                          <option>Premium Invisalign Clear Aligners Promotion (Draft)</option>
                          <option>Eid Al-Adha Veneers Radiance (Draft)</option>
                          <option>Weekend Whitening Flash Campaign (Draft)</option>
                          <option>PDPL Data Trust Guarantee (Draft)</option>
                        </select>
                      </div>
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Target Treatment</label>
                        <input value={campaignTreatment} onChange={e => setCampaignTreatment(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 focus:outline-none ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`} />
                      </div>
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Dialect Nuance Tone</label>
                        <select value={campaignDialect} onChange={e => setCampaignDialect(e.target.value)} className={`w-full border rounded-xl px-3 py-2.5 focus:outline-none cursor-pointer ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>
                          <option>Najdi Dialect (Riyadh, central)</option>
                          <option>Hijazi Dialect (Jeddah, Mecca)</option>
                          <option>Gulf Dialect (Dammam, Khobar)</option>
                          <option>Modern Standard Arabic (MSA)</option>
                        </select>
                      </div>
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Promotions & Links</label>
                        <textarea value={campaignPromotions} onChange={e => setCampaignPromotions(e.target.value)} rows={2} className={`w-full border rounded-xl px-3 py-2 focus:outline-none resize-none ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`} placeholder="Enter discount offer, clinic links, dentist names..." />
                      </div>
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Upload Media (Clinic / Doctors)</label>
                        <div className="flex flex-col gap-2">
                          <label className="cursor-pointer bg-teal-600 hover:bg-teal-700 text-white rounded-xl px-4 py-2.5 text-center font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 border border-teal-500">
                            <span className="text-white">Upload Photos</span>
                            <input type="file" multiple accept="image/*" className="hidden" onChange={handleCampaignPhotoUpload} />
                          </label>
                          {campaignPhotos.length > 0 && (
                            <div className="grid grid-cols-4 gap-2 mt-1">
                              {campaignPhotos.map((photo, idx) => (
                                <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-slate-900 border border-slate-700">
                                  <img src={photo} alt={`Upload ${idx}`} className="object-cover w-full h-full" />
                                  <button onClick={() => removeCampaignPhoto(idx)} className="absolute top-1 right-1 bg-rose-500/80 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] transition-all hover:bg-rose-600" title="Remove">&times;</button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-3 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>Regulatory Bounds Safety Check</label>
                        <div className="space-y-2">
                          {safetyChecks.map(check => (
                            <div key={check} className={`flex items-center gap-3 p-3 rounded-xl border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                              <div className="w-5 h-5 rounded bg-teal-600 flex items-center justify-center shrink-0"><Check className="w-3 h-3 text-white" /></div>
                              <span className={`text-[10.5px] font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{check}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={`rounded-2xl p-6 shadow-sm space-y-5 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <div className="flex items-center justify-between border-b pb-3">
                      <h3 className={`text-[10px] font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>AI SOCIAL MEDIA STUDIO</h3>
                      <button disabled={isCampaignGenerating} onClick={() => handleGenerateSocialPost(selectedSocialNetwork)} className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer">
                        <Sparkles className="w-3 h-3" />
                        {isCampaignGenerating ? 'Generating...' : `Generate for ${selectedSocialNetwork}`}
                      </button>
                    </div>

                    <div className={`rounded-xl border p-2.5 text-[10px] font-medium ${isCerebrasConfigured() ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' : 'border-amber-500/20 bg-amber-500/5 text-amber-400'}`}>
                      {isCerebrasConfigured() ? '⚡ Cerebras Llama 3.3-70B model online' : '⚠️ Live Cerebras API offline. Using high-fidelity local simulation.'}
                    </div>

                    <div className="space-y-4 text-xs">
                      {/* Social Network Selection Tabs */}
                      <div className={`flex border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
                        {(['Instagram', 'Facebook', 'Twitter', 'TikTok', 'Snapchat'] as const).map(network => (
                          <button
                            key={network}
                            onClick={() => setSelectedSocialNetwork(network)}
                            className={`flex-1 pb-2 text-[10.5px] font-bold uppercase transition-all border-b-2 cursor-pointer ${
                              selectedSocialNetwork === network
                                ? 'border-teal-500 text-teal-500'
                                : `border-transparent ${theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`
                            }`}
                          >
                            {network}
                          </button>
                        ))}
                      </div>

                      {/* Display generated text with textarea */}
                      <div>
                        <label className={`block uppercase tracking-widest text-[9px] mb-2 font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{selectedSocialNetwork} Post Speech & Content</label>
                        <textarea
                          value={campaignSocialTexts[selectedSocialNetwork] || ''}
                          onChange={e => setCampaignSocialTexts(prev => ({ ...prev, [selectedSocialNetwork]: e.target.value }))}
                          rows={6}
                          className={`w-full border rounded-xl px-4 py-3 text-xs leading-relaxed focus:outline-none resize-y ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'}`}
                          placeholder={`Compose or click Generate to create tailored copy for ${selectedSocialNetwork}...`}
                        />
                      </div>

                      {campaignGenerationError && (
                        <div className="text-rose-500 text-[10px] bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg">
                          {campaignGenerationError}
                        </div>
                      )}

                      {/* Simulate Posting & Publishing */}
                      <div className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-slate-800/30 border-slate-800' : 'bg-slate-50/50 border-slate-100'}`}>
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Status:</span>
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono uppercase tracking-wider font-bold ${campaignApproved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                            {campaignApproved ? 'Doctor Approved & Published' : 'Pending Doctor Approval'}
                          </span>
                        </div>
                        {campaignPhotos.length > 0 && (
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="text-slate-500">Attached Images:</span>
                            <span className="font-mono text-teal-500 font-bold">{campaignPhotos.length} uploaded image(s)</span>
                          </div>
                        )}
                        <div className="flex gap-2 pt-1.5">
                          <button
                            onClick={() => {
                              setCampaignApproved(false);
                              addAuditEntry('Reception', 'CAMPAIGN SOCIAL DRAFT SAVED', `Saved draft for ${selectedSocialNetwork}.`);
                            }}
                            className={`flex-1 py-2 border rounded-xl text-[10px] font-bold transition-all cursor-pointer ${theme === 'dark' ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}
                          >
                            Save Draft
                          </button>
                          <button
                            onClick={() => {
                              setShowPreviewModal(true);
                            }}
                            className="flex-1 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-[10px] font-bold transition-all cursor-pointer"
                          >
                            See Preview
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Scheduled Posts Calendar */}
              {campaignSubTab === 'calendar' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Queue localized Instagram, Facebook and WhatsApp campaign posts for scheduled publishing.</p>
                    <button onClick={() => setShowAddPostModal(true)} className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" />Create Post</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {scheduledPosts.map(post => (
                      <div key={post.id} className={`p-6 rounded-2xl space-y-4 shadow-sm border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                        <div className={`flex items-center justify-between pb-3 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold uppercase tracking-widest font-mono ${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'}`}>{post.platform}</span>
                            <span className={`text-slate-400`}>•</span>
                            <span className={`text-[10px] ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{post.scheduledDate}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono uppercase tracking-wider font-bold ${post.status === 'Published' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-100 text-amber-700 border border-amber-200/60'}`}>{post.status}</span>
                        </div>
                        <h4 className={`font-bold text-sm font-display ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{post.title}</h4>
                        <div className={`p-3 rounded-xl space-y-3 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                          <p className={`text-xs text-right font-normal leading-relaxed ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`} style={{ direction: 'rtl' }}>{post.captionAr}</p>
                          <div className={`pt-2 border-t text-[10.5px] italic ${theme === 'dark' ? 'border-slate-700 text-slate-500' : 'border-slate-200/60 text-slate-500'}`}>
                            <span>English Translation:</span>
                            <p className={`text-xs mt-1 font-normal leading-relaxed ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{post.captionEn}</p>
                          </div>
                        </div>
                        <div className={`flex items-center justify-between text-[11px] pt-2 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>
                          <span>Asset: <strong className="font-mono">{post.imageCategory}</strong></span>
                          <button onClick={() => setScheduledPosts(prev => prev.map(p => p.id === post.id ? { ...p, status: 'Published' } : p))} className={`text-[10px] uppercase font-bold tracking-wider cursor-pointer ${post.status === 'Published' ? 'text-slate-400 pointer-events-none' : 'text-teal-600 hover:underline'}`}>
                            {post.status === 'Published' ? 'Successfully Blasted' : 'Blast Live Instantly'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Automated Trigger Rules */}
              {campaignSubTab === 'triggers' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex items-center justify-between">
                      <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Automated campaigns via SMS/WhatsApp sequences scheduled based on patient appointments and visits.</p>
                      <button onClick={() => setShowAddTriggerModal(true)} className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"><Plus className="w-3.5 h-3.5" />Add Trigger</button>
                    </div>
                    {triggers.map(trig => (
                      <div key={trig.id} className={`p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className={`w-2.5 h-2.5 rounded-full ${trig.isActive ? 'bg-teal-500 animate-pulse' : 'bg-slate-500'}`}></span>
                            <h4 className={`font-bold text-sm font-display ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{trig.name}</h4>
                          </div>
                          <p className={`text-xs leading-relaxed font-normal ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>{trig.description}</p>
                          <div className={`p-3.5 rounded-xl border text-right ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`} style={{ direction: 'rtl' }}>
                            <span className="text-[9px] uppercase font-mono text-teal-600 font-bold tracking-widest block text-left">Trigger Template:</span>
                            <p className={`text-xs leading-relaxed font-semibold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{trig.templateTextAr}</p>
                          </div>
                          <div className={`text-[10.5px] italic ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{trig.templateTextEn}</div>
                        </div>
                        <div className="shrink-0 space-y-3 self-end sm:self-center text-right">
                          <span className="text-[10px] font-mono uppercase bg-teal-900/40 text-teal-400 border border-teal-700/40 px-2 py-0.5 rounded-md font-bold">{trig.channel}</span>
                          <div className={`text-[10px] font-semibold font-mono ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>Delay: {trig.delayHours} Hours</div>
                          <div className="flex items-center gap-3 justify-end">
                            <button onClick={() => { const p = patients[0]; handleTestMarketingTrigger(trig.name, p.demographics.name, trig.channel, trig.templateTextAr); }} className="text-[11px] font-bold text-teal-500 hover:text-teal-400 underline font-mono cursor-pointer">Simulate Fire</button>
                            <button onClick={() => setTriggers(prev => prev.map(t => t.id === trig.id ? { ...t, isActive: !t.isActive } : t))} className={`px-3 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${trig.isActive ? 'bg-teal-900/40 text-teal-400 border-teal-700/40' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>{trig.isActive ? 'Enabled' : 'Disabled'}</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className={`lg:col-span-4 rounded-2xl p-5 shadow-sm space-y-4 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <div className={`flex items-center justify-between border-b pb-2 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                      <span className={`text-[11px] font-mono uppercase tracking-wider font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>Live Delivery Logs:</span>
                      <button onClick={() => setTriggerLogMessages(['System: Terminal logs restarted.'])} className={`text-[9px] hover:underline cursor-pointer ${theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400'}`}>Clear</button>
                    </div>
                    <div className={`p-3 rounded-xl h-72 overflow-y-auto space-y-3 font-mono text-[10px] leading-relaxed border ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-600' : 'bg-slate-50 border-slate-100 text-slate-700'}`}>
                      {triggerLogMessages.map((msg, i) => (
                        <div key={i} className={`pb-2 border-b ${theme === 'dark' ? 'border-slate-900' : 'border-slate-200/50'} ${msg.startsWith('System:') ? 'text-slate-500' : 'text-teal-500 font-semibold'}`}>
                          <span className={`block font-light ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>[{new Date().toLocaleTimeString()}]</span>
                          {msg}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* POST FOR REVIEW Sub-tab */}
              {campaignSubTab === 'review' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                      Review and approve social media copy and attached media before blasting live to channels.
                    </p>
                  </div>
                  {pendingReviewPosts.length === 0 ? (
                    <div className={`p-12 text-center rounded-2xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                      <p className="text-slate-500 text-xs">No posts currently pending doctor review.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {pendingReviewPosts.map(post => (
                        <div key={post.id} className={`p-6 rounded-2xl space-y-4 shadow-sm border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                          <div className={`flex items-center justify-between pb-3 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold uppercase tracking-widest font-mono ${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'}`}>
                                {post.platform}
                              </span>
                              <span className="text-slate-400">•</span>
                              <span className={`text-[10px] text-slate-500`}>{post.dateCreated}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono uppercase tracking-wider font-bold ${
                              post.status === 'Published'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}>
                              {post.status}
                            </span>
                          </div>

                          <div className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                            <p className={`text-xs leading-relaxed font-normal ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>
                              {post.text}
                            </p>
                            
                            {post.photos.length > 0 && (
                              <div className="grid grid-cols-4 gap-2 pt-2">
                                {post.photos.map((photo, idx) => (
                                  <div key={idx} className="aspect-square rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
                                    <img src={photo} alt="" className="object-cover w-full h-full" />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-end gap-3 pt-2">
                            {post.status !== 'Published' && (
                              <>
                                <button
                                  onClick={() => handleRejectReview(post.id)}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                                    theme === 'dark' ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  Reject
                                </button>
                                <button
                                  onClick={() => handleApproveAndPost(post.id, post.platform)}
                                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                                >
                                  Approve & Post on {post.platform}
                                </button>
                              </>
                            )}
                            {post.status === 'Published' && (
                              <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Approved & Dispatched
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── SOCIAL NETWORK CONNECTIONS (Patient Acquisition) ───────────────────────────────────── */}
          {activeTab === 'social' && (
            <div ref={socialSectionRef} tabIndex={-1} className="space-y-6 animate-fade-in">
              <div>
                <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Social Network Connections</h2>
                <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Connect your clinic to social platforms. Use "Configuration" to set platform-specific credentials.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {socialNetworks.map(net => (
                  <div key={net.id} className={`p-5 rounded-2xl shadow-sm border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                    <div className="flex items-center flex-col gap-4">
                      <div className="w-20 h-20 flex items-center justify-center">{renderSocialLogo(net.id)}</div>
                      <div className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{net.name}</div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setConnections(prev => ({ ...prev, [net.id]: !prev[net.id] }))} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${connections[net.id] ? 'bg-rose-600 text-white hover:bg-rose-700' : 'bg-teal-600 text-white hover:bg-teal-700'}`}>
                          {connections[net.id] ? 'Disconnect' : 'Connect'}
                        </button>
                      </div>
                      <button onClick={() => setShowConfig(prev => ({ ...prev, [net.id]: !prev[net.id] }))} className={`text-[11px] mt-2 underline ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Configuration</button>
                      {showConfig[net.id] && (
                        <div className={`w-full mt-3 p-3 rounded-lg border text-xs ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                          <label className="block text-[10px] font-bold mb-2">API Key / Page Token</label>
                          <input placeholder="Enter platform token or app ID" className={`w-full px-3 py-2 rounded-lg text-xs focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border border-slate-700 text-slate-200' : 'bg-white border border-slate-200 text-slate-800'}`} />
                          <div className="flex items-center justify-end mt-3">
                            <button onClick={() => setShowConfig(prev => ({ ...prev, [net.id]: false }))} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs">Close</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── HIPAA SECURE LEADS PIPELINE ───────────────────────────────────── */}
          {activeTab === 'pipeline' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>PDPL Compliant Patient Acquisition Pipeline</h2>
                  <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>SDAIA-compliant data-at-rest encrypted pipeline. Prospective patient dossiers segmented locally in accordance with Saudi national data residency laws.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 rounded-full text-xs font-mono font-bold text-slate-400 shrink-0">
                  <Lock className="w-3.5 h-3.5 text-teal-400" />
                  SDAIA DATA RESIDENCY ACTIVE
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {(['New Inquiry', 'Contacted', 'Consultation Booked', 'Converted/Active'] as const).map(stage => {
                  const stageLeads = pipelineLeads.filter(l => l.stage === stage);
                  const stageValue = stageLeads.reduce((sum, l) => sum + l.value, 0);
                  const stageColors: Record<string, string> = { 'New Inquiry': 'border-amber-700/40', 'Contacted': 'border-blue-700/40', 'Consultation Booked': 'border-purple-700/40', 'Converted/Active': 'border-teal-700/40' };
                  return (
                    <div key={stage} className={`rounded-2xl border p-5 space-y-4 ${theme === 'dark' ? `bg-slate-900 ${stageColors[stage]}` : `bg-slate-100/50 ${stageColors[stage]}`}`}>
                      <div>
                        <div className="flex items-center justify-between mb-0.5">
                          <span className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{stage}</span>
                        </div>
                        <div className={`text-xs font-mono font-bold ${theme === 'dark' ? 'text-teal-400' : 'text-teal-700'}`}>{stageValue.toLocaleString()} SAR total</div>
                        <div className={`text-[9.5px] font-mono mt-0.5 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{stageLeads.length} lead{stageLeads.length !== 1 ? 's' : ''}</div>
                      </div>
                      <div className={`w-full h-px ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`} />
                      <div className="space-y-3">
                        {stageLeads.map(lead => (
                          <div key={lead.id} className={`p-4 rounded-xl border space-y-3 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 shadow-sm'}`}>
                            <div className="flex items-center gap-2">
                              <Lock className={`w-3 h-3 shrink-0 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`} />
                              <span className={`font-bold text-sm leading-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{lead.name}</span>
                            </div>
                            <div className={`text-[10px] font-mono leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{lead.source}</div>
                            <div className="flex items-center justify-between">
                              <span className={`font-mono font-bold text-xs ${theme === 'dark' ? 'text-teal-400' : 'text-teal-700'}`}>{lead.value.toLocaleString()} SAR</span>
                              <span className="text-slate-500 font-mono text-[9px]">{lead.date.split(' ')[0]}</span>
                            </div>
                            <select value={lead.stage} onChange={e => handleMovePipelineLead(lead.id, e.target.value as PipelineLead['stage'])} className={`w-full border text-[10px] px-3 py-1.5 rounded-lg font-mono cursor-pointer focus:outline-none ${theme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                              <option value="New Inquiry">New Inquiry</option>
                              <option value="Contacted">Contacted</option>
                              <option value="Consultation Booked">Consultation Booked</option>
                              <option value="Converted/Active">Converted/Active</option>
                            </select>
                          </div>
                        ))}
                        {stageLeads.length === 0 && <div className={`text-center py-6 text-[10px] font-mono ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`}>No leads in this stage</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── DROP-IN WIDGETS ───────────────────────────────────────────────── */}
          {activeTab === 'widgets' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Intelli-Connect Embeddable Widgets</h2>
                <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Embeddable code generator utility. Test how ClinicFlow widgets respond when installed on target practice portals.</p>
              </div>
              <div className={`flex items-center gap-0 border-b ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200'}`}>
                {[{ key: 'sms', label: '💬 2-Way SMS Anchor Bubble' }, { key: 'intake', label: '📋 PDPL Patient Intake Builder' }, { key: 'bmi', label: '⚖️ Aesthetic BMI Calculator' }].map(t => (
                  <button key={t.key} onClick={() => setWidgetSubTab(t.key as any)} className={`px-4 py-3 text-[10.5px] font-bold tracking-wider uppercase font-mono border-b-2 transition-all -mb-px cursor-pointer ${widgetSubTab === t.key ? 'border-teal-500 text-teal-500' : `border-transparent ${theme === 'dark' ? 'text-slate-500 hover:text-slate-300' : 'text-slate-400 hover:text-slate-600'}`}`}>{t.label}</button>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Code Generator */}
                <div className={`rounded-2xl p-6 shadow-sm space-y-5 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <h3 className={`text-[10px] font-bold uppercase tracking-widest border-b pb-3 ${theme === 'dark' ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'}`}>HTML CODE GENERATOR</h3>
                  {widgetSubTab === 'sms' && (
                    <div className="space-y-4 text-xs">
                      <p className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>Insert this script snippet into the <code className="font-mono bg-slate-800 text-teal-400 px-1.5 py-0.5 rounded text-[10px]">&lt;head&gt;</code> element of your site to display a floating conversion button on smartphone overlays.</p>
                      <pre className={`text-[10.5px] rounded-xl p-4 font-mono leading-relaxed overflow-x-auto ${theme === 'dark' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-900 text-emerald-400'}`}>{`<script
  src="https://cdn.clinicflow.sa/widget/v2/sms-anchor.js"
  data-clinic-id="${activeClinic}"
  data-position="bottom-right"
  data-theme="dark">
</script>`}</pre>
                      <div className={`p-4 rounded-xl border text-[10px] font-mono space-y-1 ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                        <div className="font-bold text-slate-300">Configuration Parameters:</div>
                        <div>data-clinic-id — Your ClinicFlow practice slug</div>
                        <div>data-position — bottom-right | bottom-left | top-right</div>
                        <div>data-theme — dark | light | auto</div>
                      </div>
                    </div>
                  )}
                  {widgetSubTab === 'intake' && (
                    <div className="space-y-4 text-xs">
                      <p className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>Use this iframe syntax inside any custom subpage to host a patient health intake form, securely compliant with KSA PDPL limits.</p>
                      <pre className={`text-[10.5px] rounded-xl p-4 font-mono leading-relaxed overflow-x-auto ${theme === 'dark' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-900 text-emerald-400'}`}>{`<iframe
  src="https://patient.clinicflow.sa/intake?clinic=${activeClinic}"
  width="100%"
  height="700px"
  frameborder="0"
  allow="camera; geolocation">
</iframe>`}</pre>
                      <div className={`p-4 rounded-xl border text-[10px] font-mono ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                        <div className="font-bold text-slate-300 mb-1">Security Notes:</div>
                        <div>• SDAIA-compliant TLS 1.3 encryption in transit</div>
                        <div>• AES-256 data-at-rest in Riyadh data cluster</div>
                        <div>• Saudi PDPL Article 18 consent flow included</div>
                      </div>
                    </div>
                  )}
                  {widgetSubTab === 'bmi' && (
                    <div className="space-y-4 text-xs">
                      <p className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>Deploy an interactive assessment widget that helps leads evaluate their BMI and routes aesthetic queries to the appropriate specialist.</p>
                      <pre className={`text-[10.5px] rounded-xl p-4 font-mono leading-relaxed overflow-x-auto ${theme === 'dark' ? 'bg-slate-950 text-emerald-400' : 'bg-slate-900 text-emerald-400'}`}>{`<script
  src="https://cdn.clinicflow.sa/widget/bmi-calc.js"
  data-clinic-id="${activeClinic}"
  data-lang="ar"
  data-theme="dark">
</script>`}</pre>
                      <div className={`p-4 rounded-xl border text-[10px] font-mono ${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                        <div className="font-bold text-slate-300 mb-1">Available Attributes:</div>
                        <div>data-lang — ar | en | both</div>
                        <div>data-route-to — specialty routing config key</div>
                        <div>data-consent — true | false (PDPL disclaimer)</div>
                      </div>
                    </div>
                  )}
                </div>
                {/* Right: Sandbox preview */}
                <div className={`rounded-2xl p-6 shadow-sm space-y-5 border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200/65'}`}>
                  <h3 className={`text-[10px] font-bold uppercase tracking-widest border-b pb-3 ${theme === 'dark' ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-100'}`}>ACTIVE SANDBOX SIMULATION PREVIEW</h3>
                  {widgetSubTab === 'sms' && (
                    <div className={`rounded-xl p-5 space-y-4 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                      <div>
                        <h4 className={`font-bold text-sm mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>2-Way SMS Conversion Widget</h4>
                        <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Fill out the inputs to generate a live lead inside the SPOC feed. The lead will appear instantly under My Leads.</p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>LEAD PATIENT NAME</label>
                          <input value={widgetSmsForm.name} onChange={e => setWidgetSmsForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none border border-slate-700 focus:border-teal-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>WHATSAPP MOBILE</label>
                            <input value={widgetSmsForm.phone} onChange={e => setWidgetSmsForm(p => ({ ...p, phone: e.target.value }))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none border border-slate-700" />
                          </div>
                          <div>
                            <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>CAMPAIGN TOKEN</label>
                            <input value={widgetSmsForm.token} onChange={e => setWidgetSmsForm(p => ({ ...p, token: e.target.value }))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-xs focus:outline-none border border-slate-700 font-mono" />
                          </div>
                        </div>
                        <div>
                          <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>CONVERSION MESSAGE</label>
                          <textarea value={widgetSmsForm.message} onChange={e => setWidgetSmsForm(p => ({ ...p, message: e.target.value }))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-sm focus:outline-none resize-none h-20 border border-slate-700" />
                        </div>
                        <button onClick={handleWidgetSmsSubmit} className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg text-sm transition-colors cursor-pointer">Submit simulated conversion → SPOC Feed</button>
                      </div>
                    </div>
                  )}
                  {widgetSubTab === 'intake' && (
                    <div className={`rounded-xl p-5 space-y-4 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                      <div>
                        <h4 className={`font-bold text-sm mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Secure Intake Form Template Builder</h4>
                        <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Select which SDAIA-compliant dossier elements to include on the patient consent form.</p>
                      </div>
                      <div className="space-y-3">
                        {['Demographics Dossier', 'Saudi National ID / Iqama Upload', 'Insurance Card Scanner (Tawuniya / Bupa)', 'Clinical Consent Signature (e-Sign)', 'Medical History Form', 'Allergy & Medication Declarations'].map(field => (
                          <div key={field} className={`flex items-center gap-3 rounded-xl p-3 cursor-pointer border ${theme === 'dark' ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
                            <div className="w-5 h-5 rounded bg-teal-600 flex items-center justify-center shrink-0"><Check className="w-3 h-3 text-white" /></div>
                            <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}`}>{field}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {widgetSubTab === 'bmi' && (
                    <div className={`rounded-xl p-5 space-y-4 border ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-100 border-slate-200'}`}>
                      <div>
                        <h4 className={`font-bold text-sm mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Aesthetic Clinical Assessment Simulator</h4>
                        <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Calculate BMI scores and display automated aesthetic contour package recommendations.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>HEIGHT (CM)</label>
                          <input type="number" value={bmiHeight} onChange={e => setBmiHeight(Number(e.target.value))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-2xl font-bold focus:outline-none border border-slate-700 text-center" />
                        </div>
                        <div>
                          <label className={`text-[9px] uppercase tracking-widest font-bold block mb-1.5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>WEIGHT (KG)</label>
                          <input type="number" value={bmiWeight} onChange={e => setBmiWeight(Number(e.target.value))} className="w-full bg-slate-900 text-slate-100 rounded-lg px-4 py-3 text-2xl font-bold focus:outline-none border border-slate-700 text-center" />
                        </div>
                      </div>
                      <button onClick={handleBmiCalculate} className="w-full bg-slate-900 hover:bg-slate-950 text-white font-bold py-3 rounded-lg text-sm transition-colors cursor-pointer border border-slate-700">Calculate Assessment & Recommendations</button>
                      {bmiResult && (
                        <div className="p-4 bg-teal-900/30 border border-teal-700/40 rounded-xl space-y-2">
                          <div className="text-2xl font-extrabold text-teal-400 font-display">BMI: {bmiResult.bmi}</div>
                          <div className="text-sm font-bold text-white">{bmiResult.category}</div>
                          <p className="text-xs text-teal-300 leading-relaxed">{bmiResult.recommendation}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── HIPAA AUDIT TRAIL ─────────────────────────────────────────────── */}
          {activeTab === 'audit' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>SDAIA Compliance Log</h2>
                  <p className={`text-xs font-normal mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Immutable activity log monitoring clinical database modifications, user telemetry views, and campaign launches.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-900/30 border border-teal-700/40 rounded-full text-[10px] font-mono font-bold text-teal-400">
                    <Activity className="w-3 h-3 animate-pulse" /> LIVE MONITORING
                  </div>
                  <button onClick={() => setAuditLog([])} className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-colors cursor-pointer ${theme === 'dark' ? 'bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700' : 'bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200'}`}>Clear Screen Logs</button>
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-lg">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                    <tr>
                      {['TIMESTAMP (RIYADH)', 'OPERATOR USER', 'ACTION CATEGORY', 'DETAILS LOG SUMMARY'].map(h => (
                        <th key={h} className={`px-5 py-4 text-[10px] font-mono font-bold uppercase tracking-wider whitespace-nowrap ${theme === 'dark' ? 'text-slate-500' : 'text-slate-900'}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-800/60 bg-slate-950' : 'divide-slate-200 bg-white'}`}>
                    {auditLog.length === 0 ? (
                      <tr><td colSpan={4} className="px-5 py-10 text-center text-slate-500 font-mono text-[10px]">No audit trail entries. Actions will be logged automatically.</td></tr>
                    ) : auditLog.map(entry => (
                      <tr key={entry.id} className={`transition-colors ${theme === 'dark' ? 'hover:bg-slate-900/70' : 'hover:bg-slate-50'}`}>
                        <td className={`px-5 py-3.5 font-mono text-[10px] whitespace-nowrap ${theme === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>{entry.timestamp}</td>
                        <td className={`px-5 py-3.5 font-mono text-[10px] whitespace-nowrap ${theme === 'dark' ? 'text-slate-400' : 'text-slate-700'}`}>{entry.operator}</td>
                        <td className={`px-5 py-3.5 font-mono font-bold text-[10px] whitespace-nowrap ${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}>{entry.category}</td>
                        <td className={`px-5 py-3.5 font-mono text-[10px] leading-relaxed ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{entry.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── PATIENT INTAKE FORM ───────────────────────────────────────────── */}
          {activeTab === 'intake' && (
            <PatientIntakeForm patients={patients} setPatients={setPatients} setSelectedPatientId={setSelectedPatientId} setActiveTab={setActiveTab} setTriggerLogMessages={setTriggerLogMessages} handleSimulateInteraction={handleSimulateInteraction} />
          )}


          {/* ── HELP TAB ──────────────────────────────────────────────────────── */}
          {activeTab === 'help' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className={`text-2xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>Help: How ClinicFlow Works</h2>
                  <p className={`mt-1 max-w-3xl text-sm leading-6 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Choose a role from the top bar to see the platform the way that team member would use it. Each section below explains what the module does, who owns it, and where to go in the demo.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setActiveTab(selectedRole.tab)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer">Open {selectedRole.label} View</button>
                  <a href="/api-docs" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"><PlugZap className="h-4 w-4 text-emerald-300" />API Docs</a>
                </div>
              </div>

              {/* Explanation diagram */}
              <section className={`max-w-4xl mx-auto rounded-2xl overflow-hidden border shadow-lg ${theme === 'dark' ? 'border-slate-800' : 'border-slate-200/70'}`}>
                <img src={explanationImg} alt="ClinicFlow SPOC Engine - How ClinicFlow turns social attention into clinic revenue" className="w-full h-auto block" />
                <div className={`px-6 py-4 text-[10.5px] font-mono ${theme === 'dark' ? 'bg-slate-900 text-slate-400 border-t border-slate-800' : 'bg-slate-50 text-slate-500 border-t border-slate-100'}`}>
                  Figure 1.1 — ClinicFlow SPOC lead ingestion & HITL AI editorial campaign distribution pipelines. All patient telemetry is encrypted AES-256 and stored in Riyadh region data clusters in compliance with Saudi PDPL.
                </div>
              </section>

              <section className={`rounded-2xl border p-5 shadow-sm ${theme === 'dark' ? 'border-teal-800/40 bg-teal-900/20' : 'border-teal-100 bg-teal-50'}`}>
                <h3 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-teal-300' : 'text-teal-800'}`}>Current Role</h3>
                <div className="mt-3 grid gap-3 md:grid-cols-[0.8fr_1.2fr]">
                  <div className={`rounded-xl p-4 ring-1 ${theme === 'dark' ? 'bg-slate-800 ring-teal-700/40' : 'bg-white ring-teal-100'}`}>
                    <div className={`text-lg font-extrabold ${theme === 'dark' ? 'text-white' : 'text-slate-950'}`}>{selectedRole.label}</div>
                    <p className={`mt-2 text-xs leading-5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{selectedRole.summary}</p>
                  </div>
                  <div className={`rounded-xl p-4 ring-1 ${theme === 'dark' ? 'bg-slate-800 ring-teal-700/40' : 'bg-white ring-teal-100'}`}>
                    <div className={`text-xs font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>How to use the demo</div>
                    <p className={`mt-2 text-sm leading-6 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Change the role in the top bar to simulate how each clinic team member interacts with ClinicFlow. Use Help anytime to understand what the section means and what action to take next.</p>
                  </div>
                </div>
              </section>

              <div className="grid gap-4 lg:grid-cols-3">
                {[
                  { role: 'Reception', tab: 'SPOC Feed + Appointments', desc: 'Answer leads from the SPOC feed, update contact notes, manage the pipeline, and confirm visits.' },
                  { role: 'Doctor', tab: 'HITL Campaigns Engine', desc: 'Approve medical claims, services, and patient-facing language before anything publishes.' },
                  { role: 'Nurse', tab: 'Patient Self-Intake', desc: 'Review forms, symptoms, consent, allergies, and preparation requirements before the patient arrives.' },
                  { role: 'Accounts', tab: 'Appointments & Analytics', desc: 'Check revenue, appointment value, and which campaigns created paying patients.' },
                  { role: 'Marketing', tab: 'Campaigns + Triggers', desc: 'Prepare scheduled content and automate follow-ups for inactive or interested patients.' },
                  { role: 'Clinic Owner', tab: 'Platform Overview', desc: 'Understand all modules, ownership structure, and how ClinicFlow fits the clinic operation.' },
                ].map(item => (
                  <div key={item.role} className={`rounded-2xl border p-5 shadow-sm ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200/70 bg-white'}`}>
                    <div className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{item.role}</div>
                    <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-teal-600">{item.tab}</div>
                    <p className={`mt-2 text-xs leading-5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className={`grid gap-6 lg:grid-cols-2`}>
                <section className={`rounded-2xl border p-6 shadow-sm ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200/70 bg-white'}`}>
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>Daily Clinic Workflow</h3>
                  <div className="mt-5 space-y-4">
                    {[
                      ['1. Reception answers leads', 'Open SPOC Feed, reply to new inquiries, add notes, and confirm next steps with the patient.'],
                      ['2. Nurse checks intake', 'Review patient self-intake before the visit so the clinic is prepared.'],
                      ['3. Doctor approves content', 'Check HITL campaigns and trigger copy before anything patient-facing goes live.'],
                      ['4. Marketing triggers follow-up', 'Use scheduled posts and automation triggers for patients who did not book yet.'],
                      ['5. Accounts reviews value', 'Check appointments, patient revenue, and HIPAA pipeline stages.'],
                    ].map(([title, body]) => (
                      <div key={title} className={`rounded-xl border p-4 ${theme === 'dark' ? 'border-slate-800 bg-slate-800/50' : 'border-slate-100 bg-slate-50'}`}>
                        <div className={`text-sm font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>{title}</div>
                        <p className={`mt-1 text-xs leading-5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{body}</p>
                      </div>
                    ))}
                  </div>
                </section>
                <section className={`rounded-2xl border p-6 shadow-sm ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200/70 bg-white'}`}>
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>Platform Modules Explained</h3>
                  <div className="mt-5 space-y-3">
                    {[
                      ['SPOC Lead Feed', 'Unifies inquiries from website, WhatsApp, SMS and Google Business into one queue.'],
                      ['HITL Campaigns Engine', 'AI-drafts campaigns. Doctor reviews and approves before any content reaches patients.'],
                      ['PDPL Leads Pipeline', 'AES-256 encrypted Kanban tracking leads from first inquiry to converted active patient.'],
                      ['Appointments', 'Shows booked services, dates, doctors, status, and confirmation actions.'],
                      ['Patient Intake', 'Collects pre-visit answers so staff know what the patient needs before arrival.'],
                      ['Embeddable Widgets', 'SMS anchor, intake form, and BMI calculator widgets with code generator.'],
                      ['SDAIA Compliance Log', 'Immutable log of all actions taken on patient data, campaigns, and system events.'],
                      ['API Docs', 'Explains how ClinicFlow connects to external CRMs and clinic systems.'],
                    ].map(([name, body]) => (
                      <div key={name} className={`rounded-xl border px-4 py-3 ${theme === 'dark' ? 'border-slate-800 bg-slate-800/50' : 'border-slate-100 bg-slate-50'}`}>
                        <div className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{name}</div>
                        <p className={`mt-1 text-xs leading-5 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{body}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <section className={`rounded-2xl border p-6 shadow-sm ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200/70 bg-white'}`}>
                <h3 className={`text-sm font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>CRM Integration Rule</h3>
                <p className={`mt-2 text-sm leading-6 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>ClinicFlow should not replace the clinic CRM by default. It should enrich it. The CRM Sync module maps leads, patients, visits, campaign source, booking status, and staff notes into systems the clinic already uses. When a sync fails, the module raises a visible error, logs the affected record, and sends a webhook to the technical owner.</p>
              </section>
            </div>
          )}

        </main>
      </div>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className={`border-t text-center py-4 text-[11px] font-medium shrink-0 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-500' : 'bg-white border-slate-200 text-slate-500'}`}>
        ClinicFlow Saudi Growth OS Workspace • Sandbox Environment • {activeClinicConfig.logo} {activeClinicConfig.name}
      </footer>

      {/* ── MODAL: Schedule Appointment ─────────────────────────────────────── */}
      {showAddApptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Schedule New Clinic Slot</h3>
            <form onSubmit={handleCreateAppointment} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Select Registered Patient</label>
                <select value={newAppt.patientId} onChange={e => setNewAppt({ ...newAppt, patientId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer">
                  {patients.map(p => <option key={p.id} value={p.id}>{p.demographics.name} ({p.demographics.whatsapp})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Treatment/Service</label><input type="text" required value={newAppt.service} onChange={e => setNewAppt({ ...newAppt, service: e.target.value })} placeholder="e.g. Veneer Polishing" className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Practitioner</label><input type="text" required value={newAppt.practitioner} onChange={e => setNewAppt({ ...newAppt, practitioner: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Date</label><input type="date" required value={newAppt.date} onChange={e => setNewAppt({ ...newAppt, date: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Time</label><input type="text" required placeholder="18:00" value={newAppt.time} onChange={e => setNewAppt({ ...newAppt, time: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono" /></div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddApptModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 transition-colors rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* ── MODAL: Add Patient ───────────────────────────────────────────────── */}
      {showAddPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Create CRM Patient Dossier</h3>
            <form onSubmit={handleCreatePatient} className="space-y-4 text-xs">
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Patient Full Name</label><input type="text" required value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} placeholder="e.g. Alanoud Al-Fayez" className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Age</label><input type="number" required value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: Number(e.target.value) })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Gender</label><select value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option value="Female">Female</option><option value="Male">Male</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">WhatsApp</label><input type="text" required value={newPatient.whatsapp} onChange={e => setNewPatient({ ...newPatient, whatsapp: e.target.value })} placeholder="+966 50 222 3333" className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono" /></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">City</label><select value={newPatient.city} onChange={e => setNewPatient({ ...newPatient, city: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option>Riyadh</option><option>Jeddah</option><option>Dammam</option><option>Khobar</option><option>Mecca</option></select></div>
              </div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Email</label><input type="email" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Favorite Service</label><input type="text" value={newPatient.favoriteService} onChange={e => setNewPatient({ ...newPatient, favoriteService: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Import FHIR JSON ─────────────────────────────────────────── */}
      {showFhirImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className={`w-full max-w-lg rounded-2xl p-6 space-y-4 shadow-xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex items-center gap-2">
              <PlugZap className="w-5 h-5 text-teal-500 animate-pulse" />
              <h3 className="text-base font-bold font-display">Import HL7 FHIR Patient Resource</h3>
            </div>
            <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
              Paste an official HL7 FHIR Patient resource payload in JSON format. The importer will validate it and map it to a local ClinicFlow profile.
            </p>
            <form onSubmit={handleImportFhirPatient} className="space-y-4 text-xs">
              <div>
                <label className={`block uppercase tracking-widest text-[9.5px] mb-1.5 font-bold ${theme === 'dark' ? 'text-slate-455' : 'text-slate-500'}`}>FHIR JSON Payload</label>
                <textarea
                  required
                  rows={10}
                  value={fhirImportText}
                  onChange={e => setFhirImportText(e.target.value)}
                  placeholder={`{\n  "resourceType": "Patient",\n  "id": "example-id",\n  "active": true,\n  "name": [{ "text": "Khaled Al-Ghamdi" }],\n  "telecom": [\n    { "system": "phone", "value": "+966 50 111 2222" }\n  ],\n  "gender": "male",\n  "birthDate": "1994-05-12",\n  "address": [{ "city": "Riyadh" }]\n}`}
                  className={`w-full font-mono text-[10.5px] p-3 rounded-xl focus:outline-none h-60 resize-none border ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-teal-400 focus:border-teal-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-teal-600'}`}
                />
              </div>

              {fhirImportError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs rounded-xl flex items-center gap-2 font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {fhirImportError}
                </div>
              )}

              {fhirImportSuccess && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs rounded-xl flex items-center gap-2 font-mono">
                  <Check className="w-4 h-4 shrink-0 animate-bounce" />
                  FHIR Payload Verified! Importing client...
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/20">
                <button type="button" onClick={() => setShowFhirImportModal(false)} className={`px-4 py-2 transition-colors rounded-xl font-bold cursor-pointer ${theme === 'dark' ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}>Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer">Validate & Import File</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Create Scheduled Post ────────────────────────────────────── */}
      {showAddPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Create Scheduled Post</h3>
            <form onSubmit={handleCreatePost} className="space-y-4 text-xs">
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Post Title</label><input type="text" required value={newPost.title} onChange={e => setNewPost({ ...newPost, title: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Platform</label><select value={newPost.platform} onChange={e => setNewPost({ ...newPost, platform: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option>Instagram</option><option>Facebook</option><option>Snapchat</option><option>WhatsApp Status</option></select></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Scheduled Date</label><input type="text" value={newPost.scheduledDate} onChange={e => setNewPost({ ...newPost, scheduledDate: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs font-mono" /></div>
              </div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Arabic Caption (RTL)</label><textarea required rows={3} value={newPost.captionAr} onChange={e => setNewPost({ ...newPost, captionAr: e.target.value })} dir="rtl" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">English Translation</label><textarea rows={2} value={newPost.captionEn} onChange={e => setNewPost({ ...newPost, captionEn: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddPostModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl cursor-pointer">Create Post</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Log Visit ─────────────────────────────────────────────────── */}
      {showLogVisitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Log Visit & Invoice</h3>
            <form onSubmit={handleLogVisit} className="space-y-4 text-xs">
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Service / Treatment</label><input type="text" required value={newVisitData.service} onChange={e => setNewVisitData({ ...newVisitData, service: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Practitioner</label><input type="text" value={newVisitData.practitioner} onChange={e => setNewVisitData({ ...newVisitData, practitioner: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Cost (SAR)</label><input type="number" value={newVisitData.cost} onChange={e => setNewVisitData({ ...newVisitData, cost: Number(e.target.value) })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Notes</label><textarea rows={2} value={newVisitData.notes} onChange={e => setNewVisitData({ ...newVisitData, notes: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowLogVisitModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl cursor-pointer">Log Visit</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Log Interaction ────────────────────────────────────────────── */}
      {showLogInteractionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Log Communication</h3>
            <form onSubmit={handleLogInteraction} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Direction</label><select value={newInteractionData.type} onChange={e => setNewInteractionData({ ...newInteractionData, type: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option value="incoming">Incoming</option><option value="outgoing">Outgoing</option></select></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Channel</label><select value={newInteractionData.channel} onChange={e => setNewInteractionData({ ...newInteractionData, channel: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option>WhatsApp</option><option>Facebook</option><option>SMS</option><option>Instagram</option><option>Phone</option></select></div>
              </div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Description</label><textarea required rows={3} value={newInteractionData.description} onChange={e => setNewInteractionData({ ...newInteractionData, description: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Campaign Name (optional)</label><input type="text" value={newInteractionData.campaignName} onChange={e => setNewInteractionData({ ...newInteractionData, campaignName: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowLogInteractionModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl cursor-pointer">Log Interaction</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Trigger ────────────────────────────────────────────────── */}
      {showAddTriggerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 font-display">Add Automation Trigger</h3>
            <form onSubmit={handleCreateTrigger} className="space-y-4 text-xs">
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Trigger Name</label><input type="text" required value={newTrigger.name} onChange={e => setNewTrigger({ ...newTrigger, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Channel</label><select value={newTrigger.channel} onChange={e => setNewTrigger({ ...newTrigger, channel: e.target.value as any })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs cursor-pointer"><option>WhatsApp</option><option>SMS</option><option>Email</option></select></div>
                <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Delay (Hours)</label><input type="number" value={newTrigger.delayHours} onChange={e => setNewTrigger({ ...newTrigger, delayHours: Number(e.target.value) })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 focus:outline-none text-xs" /></div>
              </div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">Arabic Template Text</label><textarea required rows={3} value={newTrigger.templateTextAr} onChange={e => setNewTrigger({ ...newTrigger, templateTextAr: e.target.value })} dir="rtl" className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div><label className="block text-slate-500 uppercase tracking-widest text-[9.5px] mb-1 font-semibold">English Template Text</label><textarea rows={2} value={newTrigger.templateTextEn} onChange={e => setNewTrigger({ ...newTrigger, templateTextEn: e.target.value })} className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-slate-800 focus:outline-none text-xs resize-none" /></div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddTriggerModal(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl cursor-pointer">Create Trigger</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ── MODAL: Mobile Preview Modal ────────────────────────────────────────── */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="flex flex-col md:flex-row gap-6 max-w-4xl w-full">
            
            {/* Phone Mockup Frame */}
            <div className="w-[320px] h-[640px] bg-slate-900 rounded-[42px] border-[10px] border-slate-800 shadow-2xl relative flex flex-col overflow-hidden mx-auto shrink-0 ring-1 ring-white/10">
              
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-20 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-slate-900 mr-2 border border-slate-700/50"></div>
                <div className="w-12 h-1 rounded bg-slate-900"></div>
              </div>

              {/* Status Bar */}
              <div className="h-10 pt-6 px-6 flex justify-between items-center text-[10px] text-white/90 z-10 shrink-0 font-medium font-sans">
                <span>09:41</span>
                <div className="flex items-center gap-1.5">
                  <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.07 19.58 10.48 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/></svg>
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M17 5H7c-1.1 0-1.99.9-1.99 2L5 17c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-1 11H8v-2h8v2zm0-4H8V8h8v4z"/></svg>
                </div>
              </div>

              {/* Mock Screen Content */}
              <div className="flex-1 bg-white text-slate-900 overflow-y-auto flex flex-col font-sans">
                
                {/* Platform Layout: Instagram */}
                {selectedSocialNetwork === 'Instagram' && (
                  <div className="flex flex-col flex-1">
                    {/* Header */}
                    <div className="flex items-center justify-between p-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-[10px] font-bold">CF</div>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold leading-tight">clinicflow_center</span>
                          <span className="text-[9px] text-slate-500">Riyadh, Saudi Arabia</span>
                        </div>
                      </div>
                      <span className="text-slate-400 font-bold">•••</span>
                    </div>

                    {/* Image Area */}
                    <div className="aspect-square w-full bg-slate-50 relative flex items-center justify-center border-b border-slate-100">
                      {campaignPhotos.length > 0 ? (
                        <img src={campaignPhotos[0]} alt="" className="object-cover w-full h-full" />
                      ) : (
                        <div className="text-slate-300 text-[10px] font-mono text-center p-4">
                          📷 Image Preview (No media attached)
                        </div>
                      )}
                    </div>

                    {/* Action icons */}
                    <div className="flex justify-between items-center px-3 py-2.5">
                      <div className="flex gap-3">
                        <svg className="w-5 h-5 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                        <svg className="w-5 h-5 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                        <svg className="w-5 h-5 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/></svg>
                      </div>
                      <svg className="w-5 h-5 text-slate-800" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
                    </div>

                    {/* Feed Description */}
                    <div className="px-3 pb-3 text-[11px] leading-relaxed">
                      <span className="font-bold mr-1.5 text-slate-950">clinicflow_center</span>
                      <span className="whitespace-pre-wrap">{campaignSocialTexts.Instagram || 'Sample Instagram campaign text...'}</span>
                    </div>
                  </div>
                )}

                {/* Platform Layout: Twitter (X) */}
                {selectedSocialNetwork === 'Twitter' && (
                  <div className="flex flex-col flex-1 p-3.5">
                    {/* User profile */}
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center text-white text-[11px] font-bold">CF</div>
                      <div className="flex flex-col">
                        <span className="text-[12px] font-bold text-slate-900 leading-tight">ClinicFlow Center</span>
                        <span className="text-[10px] text-slate-500">@ClinicFlow</span>
                      </div>
                    </div>

                    {/* Post Text */}
                    <div className="mt-3 text-[12px] leading-relaxed text-slate-900 whitespace-pre-wrap">
                      {campaignSocialTexts.Twitter || 'Sample Twitter campaign post speech...'}
                    </div>

                    {/* Images */}
                    {campaignPhotos.length > 0 && (
                      <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                        <img src={campaignPhotos[0]} alt="" className="object-cover w-full h-full" />
                      </div>
                    )}

                    {/* Info */}
                    <div className="mt-3 pt-3 border-t border-slate-100 text-[10.5px] text-slate-500">
                      <span>09:41 AM • Jun 11, 2026</span>
                    </div>

                    {/* Metrics / Actions */}
                    <div className="mt-3.5 py-2.5 border-y border-slate-100 flex justify-around text-slate-500">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7C4.651 9.547 4.605 10.768 4.605 12c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.092-1.209.138-2.43.138-3.662z"/></svg>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
                    </div>
                  </div>
                )}

                {/* Platform Layout: Facebook */}
                {selectedSocialNetwork === 'Facebook' && (
                  <div className="flex flex-col flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-2.5 p-3">
                      <div className="w-9 h-9 rounded-full bg-blue-800 flex items-center justify-center text-white text-[12px] font-bold">CF</div>
                      <div className="flex flex-col">
                        <span className="text-[12px] font-bold text-slate-900 leading-tight">ClinicFlow Center</span>
                        <span className="text-[9.5px] text-slate-500">Sponsored • 🌍</span>
                      </div>
                    </div>

                    {/* Copy */}
                    <div className="px-3 pb-2 text-[11.5px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {campaignSocialTexts.Facebook || 'Sample Facebook post details...'}
                    </div>

                    {/* Media */}
                    <div className="aspect-video w-full bg-slate-100 flex items-center justify-center border-y border-slate-100">
                      {campaignPhotos.length > 0 ? (
                        <img src={campaignPhotos[0]} alt="" className="object-cover w-full h-full" />
                      ) : (
                        <span className="text-slate-400 text-[10px]">📷 Preview Image</span>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex border-t border-slate-155 py-1.5 text-slate-500 font-semibold text-[10.5px] justify-around">
                      <span className="flex items-center gap-1.5 cursor-pointer">👍 Like</span>
                      <span className="flex items-center gap-1.5 cursor-pointer">💬 Comment</span>
                      <span className="flex items-center gap-1.5 cursor-pointer">↗️ Share</span>
                    </div>
                  </div>
                )}

                {/* Platform Layout: TikTok */}
                {selectedSocialNetwork === 'TikTok' && (
                  <div className="flex flex-col flex-1 h-full bg-black relative justify-between overflow-hidden text-white font-sans">
                    {/* Media background filling the entire container */}
                    <div className="absolute inset-0 w-full h-full bg-neutral-900 z-0">
                      {campaignPhotos.length > 0 ? (
                        <img src={campaignPhotos[0]} alt="" className="object-cover w-full h-full opacity-80" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-500 gap-2">
                          <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1,0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0,1-1.12-1.243l1.264-12A1.125 1.125 0 0,1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1,1-.75 0 .375.375 0 0,1 .75 0Zm7.5 0a.375.375 0 1,1-.75 0 .375.375 0 0,1 .75 0Z"/></svg>
                          <span className="text-[10px]">📷 Vertical Video/Image Preview</span>
                        </div>
                      )}
                    </div>

                    {/* Top Overlay Tabs */}
                    <div className="absolute top-2 left-0 right-0 flex justify-center items-center gap-4 text-xs font-semibold tracking-wider text-white/60 drop-shadow z-10">
                      <span className="cursor-pointer">Following</span>
                      <span className="text-white border-b-2 border-white pb-1 cursor-pointer">For You</span>
                    </div>

                    {/* Right Side Overlay Controls */}
                    <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 z-10 text-white drop-shadow">
                      {/* Profile avatar */}
                      <div className="relative mb-2">
                        <div className="w-9 h-9 rounded-full bg-teal-600 border border-white flex items-center justify-center text-white text-[11px] font-bold">CF</div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-red-500 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-bold">+</div>
                      </div>
                      
                      {/* Heart (Like) */}
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 cursor-pointer">
                          <span className="text-red-500 text-base">❤️</span>
                        </div>
                        <span className="text-[9px] mt-0.5 font-semibold">12.8K</span>
                      </div>

                      {/* Comment */}
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 cursor-pointer">
                          <span className="text-white text-base">💬</span>
                        </div>
                        <span className="text-[9px] mt-0.5 font-semibold">324</span>
                      </div>

                      {/* Bookmark */}
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 cursor-pointer">
                          <span className="text-yellow-400 text-base">⭐</span>
                        </div>
                        <span className="text-[9px] mt-0.5 font-semibold">512</span>
                      </div>

                      {/* Share */}
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 cursor-pointer">
                          <span className="text-white text-sm">➡️</span>
                        </div>
                        <span className="text-[9px] mt-0.5 font-semibold">89</span>
                      </div>
                    </div>

                    {/* Bottom overlay info */}
                    <div className="absolute bottom-2 left-3 right-16 z-10 flex flex-col gap-1.5 text-left bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 rounded-xl text-white">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs">@clinicflow_center</span>
                        <span className="bg-sky-500 text-white text-[8px] px-1 rounded-full">✓</span>
                      </div>
                      <p className="text-[10px] leading-snug font-normal text-white/95 line-clamp-3 whitespace-pre-wrap">
                        {campaignSocialTexts.TikTok || 'Discover the most advanced clinical operations system in Riyadh! #dentistry #saudi #Invisalign'}
                      </p>
                      <div className="flex items-center gap-1 text-[9px] text-white/70 mt-0.5 truncate">
                        <span className="text-xs">🎵</span>
                        <span className="animate-marquee whitespace-nowrap">ClinicFlow Center • Original Audio</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Platform Layout: Snapchat */}
                {selectedSocialNetwork === 'Snapchat' && (
                  <div className="flex flex-col flex-1 h-full bg-slate-900 relative justify-between overflow-hidden text-white font-sans">
                    {/* Media background filling the entire container */}
                    <div className="absolute inset-0 w-full h-full bg-neutral-800 z-0">
                      {campaignPhotos.length > 0 ? (
                        <img src={campaignPhotos[0]} alt="" className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                          <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"/></svg>
                          <span className="text-[10px]">📷 Snapchat Image Preview</span>
                        </div>
                      )}
                    </div>

                    {/* Top Header */}
                    <div className="absolute top-2 left-0 right-0 px-3 flex items-center justify-between z-10 bg-gradient-to-b from-black/60 to-transparent pt-1 pb-4">
                      <div className="flex items-center gap-2">
                        {/* Ghost/Snap Logo placeholder or ClinicFlow icon */}
                        <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-black text-[12px] font-bold font-mono shadow-sm">
                          👻
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-[11px] font-extrabold tracking-wide text-white leading-tight">ClinicFlow Center</span>
                          <span className="text-[8.5px] text-white/75 font-semibold">Sponsored</span>
                        </div>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-black/30 flex items-center justify-center text-white/90 text-xs font-bold cursor-pointer">
                        •••
                      </div>
                    </div>

                    {/* Middle caption card overlay */}
                    <div className="absolute top-1/3 left-4 right-4 p-3 bg-black/60 backdrop-blur-md rounded-2xl border border-white/10 text-white z-10 text-center shadow-lg">
                      <p className="text-[11px] font-bold tracking-wide leading-relaxed whitespace-pre-wrap">
                        {campaignSocialTexts.Snapchat || 'Transform your smile today! Tap to book at ClinicFlow.'}
                      </p>
                    </div>

                    {/* Bottom Swipe CTA */}
                    <div className="absolute bottom-3 left-0 right-0 z-10 flex flex-col items-center justify-center bg-gradient-to-t from-black/80 to-transparent pt-6 pb-2">
                      {/* Swipe up chevron indicator */}
                      <span className="text-white text-xs animate-bounce mb-1">▲</span>
                      
                      {/* CTA button glassmorphism style */}
                      <div className="px-5 py-2 bg-yellow-400 text-black hover:bg-yellow-300 font-extrabold rounded-full text-[10px] tracking-widest uppercase cursor-pointer shadow-md transition-all active:scale-95">
                        BOOK NOW
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions Panel */}
            <div className="flex-1 flex flex-col justify-center max-w-sm space-y-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl text-slate-200">
              <div>
                <h3 className="text-lg font-bold font-display text-white">Review & Approve Wording</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Carefully preview how your post will render on mobile. Ensure medical terms are compliant before finalizing.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800 space-y-2">
                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Platform target</div>
                <div className="text-sm font-bold text-teal-400 flex items-center gap-2">
                  <span>{selectedSocialNetwork} App Layout</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={async () => {
                    await handleGenerateSocialPost(selectedSocialNetwork);
                  }}
                  disabled={isCampaignGenerating}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-100 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-700 disabled:opacity-50"
                >
                  {isCampaignGenerating ? 'Regenerating...' : '🔄 Recreate Wording'}
                </button>
                <button
                  onClick={handleSendForReview}
                  className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  📤 Send for Review
                </button>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="w-full py-2 text-slate-400 hover:text-slate-300 text-xs font-semibold cursor-pointer text-center"
                >
                  Cancel
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
