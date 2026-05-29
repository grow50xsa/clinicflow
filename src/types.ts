/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Demographic {
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  whatsapp: string;
  email: string;
  city: 'Riyadh' | 'Jeddah' | 'Dammam' | 'Khobar' | 'Mecca';
  avatarUrl?: string;
  notes?: string;
}

export interface PatientInteraction {
  id: string;
  type: 'incoming' | 'outgoing'; // Incoming = Patient contacted clinic; Outgoing = Clinic outreach SMS/WhatsApp
  channel: 'WhatsApp' | 'Facebook' | 'SMS' | 'Instagram' | 'Phone';
  date: string;
  description: string;
  campaignName?: string; // If outgoing, campaign name or automated trigger
}

export interface VisitHistory {
  id: string;
  date: string;
  service: string;
  practitioner: string;
  cost: number;
  notes?: string;
}

export interface PatientCRM {
  id: string;
  demographics: Demographic;
  interactions: PatientInteraction[];
  visits: VisitHistory[];
  totalPayments: number; // total revenue SAR
  visitsCount: number;
  favoriteServices: string[];
}

export interface ScheduledPost {
  id: string;
  title: string;
  captionAr: string;
  captionEn: string;
  platform: 'Instagram' | 'Facebook' | 'Snapchat' | 'WhatsApp Status';
  scheduledDate: string;
  status: 'Scheduled' | 'Draft' | 'Published';
  imageCategory: 'dental' | 'derma' | 'clinic' | 'wellness';
}

export interface MarketingTrigger {
  id: string;
  name: string;
  description: string;
  eventName: string; // "post_visit", "dormant_30d", "loyalty_3visits", "lead_no_booking"
  channel: 'WhatsApp' | 'SMS' | 'Email';
  templateTextAr: string;
  templateTextEn: string;
  isActive: boolean;
  delayHours: number;
}

export interface WaitlistActionLog {
  id: string;
  performedAt: string;
  action: string;
  notes?: string;
}

export interface ClinicWaitlistLead {
  id: string;
  clinicName: string;
  contactName: string;
  whatsapp: string;
  city: string;
  practitionersCount: number;
  adChannels: string[];
  submittedAt: string;
  status: 'New' | 'Contacted' | 'Demo Scheduled' | 'Onboarded';
  acquisitionType: string;
  actionLog?: WaitlistActionLog[];
  // Optional fields for web waitlist capture flow
  email?: string;
  phone?: string;
  accessCount?: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientWhatsapp: string;
  service: string;
  practitioner: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: 'Confirmed' | 'Pending AI Auto-Confirm' | 'Completed' | 'Cancelled';
  assignedRoom?: string;
}

export interface ClinicConfig {
  id: string;
  name: string;
  city: string;
  logo: string;
}
