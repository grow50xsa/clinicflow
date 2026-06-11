import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { getInitialLeadsForClinic, getInitialPostsForClinic } from '../data/mockData';
import { ClinicWaitlistLead, ScheduledPost } from '../types';

type Channel = 'Web Form' | 'Two-Way SMS' | 'GBP' | 'Meta DMs';

export interface LeadFeedItem extends ClinicWaitlistLead {
  sourceChannel: Channel;
  sourceToken?: string;
}

export type CampaignStatus = 'AI Drafted - Pending Clinical Approval' | 'Approved & Scheduled';

export interface CampaignDraft {
  id: string;
  title: string;
  targetTreatment: string;
  audienceNuance: string;
  regulatoryRegion: string;
  status: CampaignStatus;
  channels: Channel[];
  createdAt: string;
}

export interface AuditLogEvent {
  id: string;
  who: string;
  when: string;
  action: string;
  details?: string;
}

interface ClinicFlowState {
  clinicId: string;
  leadFeed: LeadFeedItem[];
  campaigns: CampaignDraft[];
  scheduledPosts: ScheduledPost[];
  auditLog: AuditLogEvent[];
}

type Action =
  | { type: 'seed'; clinicId: string }
  | { type: 'approveCampaign'; id: string; approver: string }
  | { type: 'moveLead'; id: string; status: ClinicWaitlistLead['status']; actor: string };

const initialState: ClinicFlowState = {
  clinicId: 'riyadh_dental',
  leadFeed: [],
  campaigns: [],
  scheduledPosts: [],
  auditLog: []
};

function reducer(state: ClinicFlowState, action: Action): ClinicFlowState {
  switch (action.type) {
    case 'seed': {
      const clinicId = action.clinicId;
      const leads: LeadFeedItem[] = getInitialLeadsForClinic(clinicId).map((l, idx) => ({
        ...l,
        sourceChannel: ((l.adChannels && l.adChannels.length > 0) ? 'Web Form' : (idx % 2 === 0 ? 'Meta DMs' : 'Two-Way SMS')) as Channel,
        sourceToken: 'src_' + Math.random().toString(36).slice(2, 8)
      }));

      const seededCampaign: CampaignDraft = {
        id: 'camp_ai_1',
        title: 'Botox Summer Retargeting - AI Draft',
        targetTreatment: 'Botox Lift',
        audienceNuance: 'Women 30-50, coastal cities',
        regulatoryRegion: 'KSA - PDPL + MOH guidance',
        status: 'AI Drafted - Pending Clinical Approval',
        channels: ['Meta DMs', 'GBP'],
        createdAt: new Date().toISOString()
      };

      return {
        ...state,
        clinicId,
        leadFeed: leads,
        campaigns: [seededCampaign],
        scheduledPosts: getInitialPostsForClinic(clinicId),
        auditLog: [
          { id: 'audit_seed_1', who: 'system', when: new Date().toISOString(), action: 'Seeded clinic state', details: `Clinic ${clinicId} seeded` }
        ]
      };
    }
    case 'approveCampaign': {
      const campaigns: CampaignDraft[] = state.campaigns.map(c => c.id === action.id ? { ...c, status: 'Approved & Scheduled' as CampaignStatus } : c);

      // Create a scheduled post entry for each channel (simplified)
      const newPosts: ScheduledPost[] = campaigns.filter(c => c.id === action.id).flatMap(c =>
        c.channels.map((ch, i) => ({
          id: `sched_${action.id}_${i}_${Date.now()}`,
          title: c.title + ' — ' + ch,
          captionAr: '',
          captionEn: `${c.title} — Pushed to ${ch}`,
          platform: ch === 'Meta DMs' ? 'Instagram' : (ch === 'GBP' ? 'Facebook' : 'WhatsApp Status'),
          scheduledDate: new Date(Date.now() + 1000 * 60 * 60).toISOString().slice(0,16),
          status: 'Scheduled',
          imageCategory: 'clinic'
        }))
      );

      const audit: AuditLogEvent = { id: 'audit_' + Date.now(), who: action.approver, when: new Date().toISOString(), action: 'Approved Campaign', details: `Campaign ${action.id} approved and scheduled` };

      return {
        ...state,
        campaigns,
        scheduledPosts: [...newPosts, ...state.scheduledPosts],
        auditLog: [audit, ...state.auditLog]
      };
    }
    case 'moveLead': {
      const leadFeed = state.leadFeed.map(l => l.id === action.id ? { ...l, status: action.status } : l);
      const audit: AuditLogEvent = { id: 'audit_' + Date.now(), who: action.actor, when: new Date().toISOString(), action: 'Moved Lead', details: `Lead ${action.id} moved to ${action.status}` };
      return { ...state, leadFeed, auditLog: [audit, ...state.auditLog] };
    }
    default:
      return state;
  }
}

const ClinicFlowContext = createContext<{
  state: ClinicFlowState;
  approveCampaign: (id: string, approver?: string) => void;
  moveLead: (id: string, status: ClinicWaitlistLead['status'], actor?: string) => void;
  seedClinic: (clinicId: string) => void;
} | null>(null);

export const ClinicFlowProvider: React.FC<{ clinicId?: string; children?: React.ReactNode }> = ({ clinicId = 'riyadh_dental', children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    dispatch({ type: 'seed', clinicId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clinicId]);

  const approveCampaign = (id: string, approver = 'clinical_lead') => dispatch({ type: 'approveCampaign', id, approver });
  const moveLead = (id: string, status: ClinicWaitlistLead['status'], actor = 'operator') => dispatch({ type: 'moveLead', id, status, actor });
  const seedClinic = (cid: string) => dispatch({ type: 'seed', clinicId: cid });

  return (
    <ClinicFlowContext.Provider value={{ state, approveCampaign, moveLead, seedClinic }}>
      {children}
    </ClinicFlowContext.Provider>
  );
};

export const useClinicFlow = () => {
  const ctx = useContext(ClinicFlowContext);
  if (!ctx) throw new Error('useClinicFlow must be used inside ClinicFlowProvider');
  return ctx;
};

export default ClinicFlowContext;
