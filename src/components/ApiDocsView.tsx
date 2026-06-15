import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Database,
  FileText,
  Home,
  KeyRound,
  Moon,
  Play,
  Search,
  ShieldCheck,
  Sun,
  Terminal,
  Webhook
} from 'lucide-react';

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface ApiParam {
  name: string;
  type: 'Header' | 'Path' | 'Query' | 'Body';
  required?: boolean;
  description: string;
  defaultValue?: string;
}

interface EndpointDoc {
  id: string;
  section: string;
  title: string;
  method: Method;
  path: string;
  status?: 'NEW' | 'UPDATED';
  description: string;
  security: string;
  owner: string;
  demoScreen: string;
  params: ApiParam[];
  bodyType?: string;
  bodyExample?: string;
  responseExample: string;
  responseExamples?: Record<string, string>;
}

const methodStyles: Record<Method, string> = {
  GET: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  POST: 'bg-sky-100 text-sky-800 border-sky-200',
  PATCH: 'bg-violet-100 text-violet-800 border-violet-200',
  PUT: 'bg-amber-100 text-amber-800 border-amber-200'
  ,DELETE: 'bg-rose-100 text-rose-800 border-rose-200'
};

const sections = [
  'Introduction',
  'Platform Sections',
  'Roles',
  'Analytics',
  'Payments',
  'Social Networks',
  'Saudi CRMs',
  'Social CRM',
  'Patient Intake',
  'Social Publishing',
  'Automation Triggers',
  'Help',
  'Webhooks',
  'HL7 FHIR Standards'
];

const sharedErrorExamples: Record<string, string> = {
  '400': `{
  "error": "validation_failed",
  "message": "One or more request fields are invalid.",
  "fields": [
    { "name": "patientId", "reason": "required" },
    { "name": "date", "reason": "must be a future date" }
  ]
}`,
  '401': `{
  "error": "unauthorized",
  "message": "Missing or invalid API key.",
  "hint": "Pass a valid Bearer token in the Authorization header."
}`,
  '403': `{
  "error": "forbidden",
  "message": "The module is disabled for this clinic or your token lacks the required scope.",
  "requiredScope": "analytics:read",
  "moduleEnabled": false
}`,
  '409': `{
  "error": "conflict",
  "message": "A duplicate record already exists.",
  "conflictingId": "patient_1001",
  "hint": "Use PATCH to update the existing record instead."
}`,
  '422': `{
  "error": "business_rule_blocked",
  "message": "Action blocked by a business rule.",
  "rule": "patient_consent_required",
  "detail": "consentAccepted must be true before submitting an intake form."
}`,
  '503': `{
  "error": "service_unavailable",
  "message": "A downstream dependency is temporarily unavailable.",
  "dependency": "crm_sync",
  "retryAfterSeconds": 30
}`
};

const endpoints: EndpointDoc[] = [
  {
    id: 'platform-overview',
    section: 'Platform Sections',
    title: 'Get platform sections',
    method: 'GET',
    path: '/v1/demo/platform-sections',
    status: 'NEW',
    description: 'Returns the color-coded operating sections shown in the Interactive Demo platform overview.',
    security: 'Bearer API key and X-Clinic-Id are required.',
    owner: 'Clinic Owner',
    demoScreen: 'Platform Sections',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' },
      { name: 'includeHelpLinks', type: 'Query', description: 'Include contextual help anchors.', defaultValue: 'true' }
    ],
    responseExample: `{
  "data": [
    { "name": "Lead Capture", "owner": "Reception", "color": "emerald", "enabled": true },
    { "name": "AI Campaign Studio", "owner": "Doctor", "color": "sky", "enabled": true },
    { "name": "CRM Sync", "owner": "Operations", "color": "indigo", "enabled": true },
    { "name": "Patient Intake", "owner": "Nurse", "color": "rose", "enabled": true },
    { "name": "Revenue Attribution", "owner": "Accounts", "color": "violet", "enabled": true }
  ]
}`,
    responseExamples: {
      '200': `{
  "data": [
    { "name": "Lead Capture", "owner": "Reception", "color": "emerald", "enabled": true },
    { "name": "AI Campaign Studio", "owner": "Doctor", "color": "sky", "enabled": true },
    { "name": "CRM Sync", "owner": "Operations", "color": "indigo", "enabled": true },
    { "name": "Patient Intake", "owner": "Nurse", "color": "rose", "enabled": true },
    { "name": "Revenue Attribution", "owner": "Accounts", "color": "violet", "enabled": true }
  ]
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'patient-create',
    section: 'Social CRM',
    title: 'Create patient file',
    method: 'POST',
    path: '/v1/patients',
    description: 'Creates a new patient file in the Social CRM.',
    security: 'Requires patients write scope.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "name": "New Patient",
  "whatsapp": "+966 5X XXX XXXX",
  "favoriteServices": ["Teeth Whitening"]
}`,
    responseExample: `{
  "id": "patient_1009",
  "name": "New Patient",
  "whatsapp": "+966 5X XXX XXXX",
  "visitsCount": 0
}`
  },
  {
    id: 'patient-update',
    section: 'Social CRM',
    title: 'Update patient file',
    method: 'PUT',
    path: '/v1/patients/{patientId}',
    description: 'Updates an existing patient file (full update).',
    security: 'Requires patients write scope.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'patientId', type: 'Path', required: true, description: 'Patient file ID.', defaultValue: 'patient_1001' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "name": "Sarah Al-Qahtani",
  "whatsapp": "+966 55 123 4567",
  "favoriteServices": ["Teeth Whitening"]
}`,
    responseExample: `{
  "id": "patient_1001",
  "name": "Sarah Al-Qahtani",
  "whatsapp": "+966 55 123 4567",
  "visitsCount": 4
}`
  },
  {
    id: 'patient-delete',
    section: 'Social CRM',
    title: 'Delete patient file',
    method: 'DELETE',
    path: '/v1/patients/{patientId}',
    description: 'Deletes a patient file from the Social CRM (soft delete in demo).',
    security: 'Requires patients write scope or clinic owner.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'patientId', type: 'Path', required: true, description: 'Patient file ID.', defaultValue: 'patient_1001' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "deleted": true,
  "id": "patient_1001"
}`
  },
  {
    id: 'family-link',
    section: 'Social CRM',
    title: 'Link family dependent',
    method: 'POST',
    path: '/v1/patients/{patientId}/family/link',
    description: 'Links a dependent family member to a family head person (guardian) for shared scheduling, billing, and record delegation.',
    security: 'Requires family:write scope.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'patientId', type: 'Path', required: true, description: 'ID of the head person (family head).', defaultValue: 'patient_1001' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "dependentId": "patient_1002",
  "relationship": "Child",
  "allowRecordSharing": true,
  "consentAccepted": true
}`,
    responseExample: `{
  "success": true,
  "familyHeadId": "patient_1001",
  "dependentId": "patient_1002",
  "relationship": "Child",
  "allowRecordSharing": true,
  "status": "Linked"
}`
  },
  {
    id: 'family-list',
    section: 'Social CRM',
    title: 'List family members',
    method: 'GET',
    path: '/v1/patients/{patientId}/family',
    description: 'Retrieves all dependent family members linked to a patient head person (or details of the head person if calling for a dependent).',
    security: 'Requires family:read scope.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'patientId', type: 'Path', required: true, description: 'Patient ID (can be head person or dependent).', defaultValue: 'patient_1001' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "isFamilyHead": true,
  "headPerson": {
    "id": "patient_1001",
    "name": "Sarah Al-Qahtani"
  },
  "dependents": [
    {
      "id": "patient_1002",
      "name": "Fahad Al-Qahtani",
      "relationship": "Child",
      "allowRecordSharing": true,
      "dateOfBirth": "2018-04-12"
    }
  ]
}`
  },
  {
    id: 'roles',
    section: 'Roles',
    title: 'List admin and platform roles',
    method: 'GET',
    path: '/v1/demo/roles',
    status: 'UPDATED',
    description: 'Returns the multi-tenant role matrix, detailing permissions for Brands, Merchants, Branches, Clinics, Providers, and Government auditors.',
    security: 'Bearer API key is required.',
    owner: 'All Teams',
    demoScreen: 'Top Role Selector',
    params: [{ name: 'locale', type: 'Query', description: 'Response language.', defaultValue: 'en' }],
    responseExample: `{
  "roles": [
    {
      "id": "brand_owner",
      "label": "Brand Owner (Merchant)",
      "scope": "global",
      "description": "Full access to financial analytics and logs across all physical clinic branches.",
      "permissions": ["analytics:read", "billing:write", "branches:manage"]
    },
    {
      "id": "clinic_manager",
      "label": "Clinic Branch Manager",
      "scope": "branch",
      "description": "Manages operational tools, patient queues, and staff assignments for a single branch clinic.",
      "permissions": ["patients:read", "appointments:write", "staff:manage"]
    },
    {
      "id": "provider_doctor",
      "label": "Healthcare Provider (Doctor)",
      "scope": "branch",
      "description": "Performs medical consultations, notes, and updates patient clinical files.",
      "permissions": ["patients:read", "intake:write", "clinical:write"]
    },
    {
      "id": "receptionist",
      "label": "Clinic Receptionist",
      "scope": "branch",
      "description": "Registers walk-in patient files, schedules appointments, and handles messaging status notifications.",
      "permissions": ["patients:read", "patients:write", "appointments:write", "family:write"]
    },
    {
      "id": "compliance_auditor",
      "label": "Government Compliance Auditor",
      "scope": "global_restricted",
      "description": "MOH and regulatory audit accounts, checking data residency, patient logs, and access audit records.",
      "permissions": ["audit:read", "compliance:verify"]
    }
  ]
}`,
    responseExamples: {
      '200': `{
  "roles": [
    {
      "id": "brand_owner",
      "label": "Brand Owner (Merchant)",
      "scope": "global",
      "description": "Full access to financial analytics and logs across all physical clinic branches.",
      "permissions": ["analytics:read", "billing:write", "branches:manage"]
    },
    {
      "id": "clinic_manager",
      "label": "Clinic Branch Manager",
      "scope": "branch",
      "description": "Manages operational tools, patient queues, and staff assignments for a single branch clinic.",
      "permissions": ["patients:read", "appointments:write", "staff:manage"]
    },
    {
      "id": "provider_doctor",
      "label": "Healthcare Provider (Doctor)",
      "scope": "branch",
      "description": "Performs medical consultations, notes, and updates patient clinical files.",
      "permissions": ["patients:read", "intake:write", "clinical:write"]
    },
    {
      "id": "receptionist",
      "label": "Clinic Receptionist",
      "scope": "branch",
      "description": "Registers walk-in patient files, schedules appointments, and handles messaging status notifications.",
      "permissions": ["patients:read", "patients:write", "appointments:write", "family:write"]
    },
    {
      "id": "compliance_auditor",
      "label": "Government Compliance Auditor",
      "scope": "global_restricted",
      "description": "MOH and regulatory audit accounts, checking data residency, patient logs, and access audit records.",
      "permissions": ["audit:read", "compliance:verify"]
    }
  ]
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'analytics',
    section: 'Analytics',
    title: 'Get clinic math dashboard',
    method: 'GET',
    path: '/v1/demo/analytics',
    description: 'Returns revenue, patient count, booking conversion, and scheduler signals shown in Clinic Math & Scheduler.',
    security: 'Requires analytics read scope.',
    owner: 'Accounts',
    demoScreen: 'Clinic Math & Scheduler',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' },
      { name: 'dateRange', type: 'Query', description: 'today, 7d, 30d, or quarter.', defaultValue: '30d' }
    ],
    responseExample: `{
  "revenueSar": 128750,
  "registeredPatientFiles": 18,
  "leadToBookingRate": 74.2,
  "confirmedAppointments": 9,
  "topService": "Hollywood Smile Check"
}`,
    responseExamples: {
      '200': `{
  "revenueSar": 128750,
  "registeredPatientFiles": 18,
  "leadToBookingRate": 74.2,
  "confirmedAppointments": 9,
  "topService": "Hollywood Smile Check"
}`,
      ...sharedErrorExamples,
      '403': `{
  "error": "forbidden",
  "message": "Your token does not have the analytics:read scope.",
  "requiredScope": "analytics:read",
  "moduleEnabled": true
}`
    }
  },
  // New endpoints
  {
    id: 'payment-gateways',
    section: 'Payments',
    title: 'List payment gateways',
    method: 'GET',
    path: '/v1/payments/gateways',
    description: 'Returns the configured payment gateway options such as STC Pay, Stripe, PayTabs, Tap, and others.',
    security: 'Requires payments read scope.',
    owner: 'Finance',
    demoScreen: 'Payments Overview',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{\n  "gateways": [\n    { "id": "stc_pay", "name": "STC Pay" },\n    { "id": "stripe", "name": "Stripe" },\n    { "id": "paytabs", "name": "PayTabs" },\n    { "id": "tap", "name": "Tap" }\n  ]\n}`,
  },
  {
    id: 'social-networks',
    section: 'Social Networks',
    title: 'List supported social networks',
    method: 'GET',
    path: '/v1/social/networks',
    description: 'Provides a list of social network integrations available (Instagram, TikTok, YouTube, Snapchat).',
    security: 'Requires social publishing read scope.',
    owner: 'Marketing',
    demoScreen: 'Social Networks Overview',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{\n  "networks": [\n    { "id": "instagram", "name": "Instagram" },\n    { "id": "tiktok", "name": "TikTok" },\n    { "id": "youtube", "name": "YouTube" },\n    { "id": "snapchat", "name": "Snapchat" }\n  ]\n}`,
  },
  {
    id: 'saudi-crms',
    section: 'Saudi CRMs',
    title: 'List Saudi clinic CRM integrations',
    method: 'GET',
    path: '/v1/crm/saudi',
    description: 'Enumerates the Saudi-specific CRM sync services used by the platform.',
    security: 'Requires crm read scope.',
    owner: 'Operations',
    demoScreen: 'Saudi CRM Overview',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{\n  "crms": [\n    { "id": "crm1", "name": "CRM Alpha" },\n    { "id": "crm2", "name": "CRM Beta" }\n  ]\n}`,
  },
  {
    id: 'patients',
    section: 'Social CRM',
    title: 'List patient files',
    method: 'GET',
    path: '/v1/patients',
    status: 'UPDATED',
    description: 'Returns Social CRM patient files with visits, revenue, services, and interaction summary.',
    security: 'Requires patient CRM read scope.',
    owner: 'Reception',
    demoScreen: 'Social CRM Core',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' },
      { name: 'search', type: 'Query', description: 'Patient name or WhatsApp search.', defaultValue: 'Sarah' }
    ],
    responseExample: `{
  "data": [
    {
      "id": "patient_1001",
      "name": "Sarah Al-Qahtani",
      "whatsapp": "+966 55 123 4567",
      "favoriteServices": ["Teeth Whitening", "Hollywood Smile"],
      "visitsCount": 4,
      "totalPaymentsSar": 9200
    }
  ]
}`,
    responseExamples: {
      '200': `{
  "data": [
    {
      "id": "patient_1001",
      "name": "Sarah Al-Qahtani",
      "whatsapp": "+966 55 123 4567",
      "favoriteServices": ["Teeth Whitening", "Hollywood Smile"],
      "visitsCount": 4,
      "totalPaymentsSar": 9200
    }
  ]
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'appointment-create',
    section: 'Analytics',
    title: 'Create appointment',
    method: 'POST',
    path: '/v1/appointments',
    description: 'Creates a scheduler appointment and returns the confirmation shown in the demo scheduler.',
    security: 'Requires appointments write scope.',
    owner: 'Reception',
    demoScreen: 'Clinic Math & Scheduler',
    params: [
      { name: 'patientId', type: 'Body', required: true, description: 'Patient file ID.', defaultValue: 'patient_1001' },
      { name: 'service', type: 'Body', required: true, description: 'Service name.', defaultValue: 'Hollywood Smile Check' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "patientId": "patient_1001",
  "service": "Hollywood Smile Check",
  "practitioner": "Dr. Sarah Al-Ahmad",
  "date": "2026-06-18",
  "time": "16:00"
}`,
    responseExample: `{
  "appointmentId": "appt_demo_882",
  "status": "Confirmed",
  "whatsappReminder": "queued"
}`,
    responseExamples: {
      '200': `{
  "appointmentId": "appt_demo_882",
  "status": "Confirmed",
  "whatsappReminder": "queued"
}`,
      '202': `{
  "appointmentId": "appt_demo_882",
  "status": "Processing",
  "message": "Appointment accepted and is being confirmed asynchronously.",
  "pollUrl": "/v1/appointments/appt_demo_882/status"
}`,
      ...sharedErrorExamples,
      '409': `{
  "error": "conflict",
  "message": "This time slot is already booked for Dr. Sarah Al-Ahmad.",
  "conflictingAppointmentId": "appt_demo_881",
  "hint": "Choose a different time or practitioner."
}`
    }
  },
  {
    id: 'intake',
    section: 'Patient Intake',
    title: 'Create patient intake',
    method: 'POST',
    path: '/v1/intake/forms',
    description: 'Submits the same pre-visit intake information collected in the Patient Self-Intake Form section.',
    security: 'Requires intake write scope and patient consent.',
    owner: 'Nurse',
    demoScreen: 'Patient Self-Intake Form',
    params: [
      { name: 'patientId', type: 'Body', required: true, description: 'Patient file ID.', defaultValue: 'patient_1001' },
      { name: 'consentAccepted', type: 'Body', required: true, description: 'Patient consent flag.', defaultValue: 'true' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "patientId": "patient_1001",
  "mainConcern": "Sensitivity after whitening",
  "allergies": "None",
  "consentAccepted": true
}`,
    responseExample: `{
  "intakeId": "intake_441",
  "status": "Ready for nurse review",
  "riskFlags": []
}`,
    responseExamples: {
      '200': `{
  "intakeId": "intake_441",
  "status": "Ready for nurse review",
  "riskFlags": []
}`,
      '202': `{
  "intakeId": "intake_441",
  "status": "Processing",
  "message": "Intake form received and being reviewed by the care team."
}`,
      ...sharedErrorExamples,
      '422': `{
  "error": "business_rule_blocked",
  "message": "Intake cannot be submitted without patient consent.",
  "rule": "patient_consent_required",
  "detail": "Set consentAccepted to true to proceed."
}`
    }
  },
  {
    id: 'intake-get',
    section: 'Patient Intake',
    title: 'Get patient intake',
    method: 'GET',
    path: '/v1/intake/forms/{intakeId}',
    description: 'Retrieves a submitted intake form for review by nursing staff.',
    security: 'Requires intake read scope and clinic tenant header.',
    owner: 'Nurse',
    demoScreen: 'Patient Self-Intake Form',
    params: [
      { name: 'intakeId', type: 'Path', required: true, description: 'Intake record ID.', defaultValue: 'intake_441' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "intakeId": "intake_441",
  "patientId": "patient_1001",
  "mainConcern": "Sensitivity after whitening",
  "consentAccepted": true,
  "status": "Ready for nurse review"
}`
  },
  {
    id: 'intake-update',
    section: 'Patient Intake',
    title: 'Update patient intake',
    method: 'PUT',
    path: '/v1/intake/forms/{intakeId}',
    description: 'Updates an existing intake form record (nurse review updates).',
    security: 'Requires intake write scope.',
    owner: 'Nurse',
    demoScreen: 'Patient Self-Intake Form',
    params: [
      { name: 'intakeId', type: 'Path', required: true, description: 'Intake record ID.', defaultValue: 'intake_441' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "mainConcern": "Sensitivity after whitening",
  "riskFlags": ["allergy:penicillin"]
}`,
    responseExample: `{
  "intakeId": "intake_441",
  "status": "Ready for nurse review",
  "updated": true
}`
  },
  {
    id: 'posts',
    section: 'Social Publishing',
    title: 'Schedule social post',
    method: 'POST',
    path: '/v1/modules/social-publishing/posts/{postId}/schedule',
    description: 'Schedules an approved Arabic/English social post from the Social Scheduled Posts section.',
    security: 'Requires social publishing write scope.',
    owner: 'Marketing',
    demoScreen: 'Clinic Social Scheduled Posts',
    params: [
      { name: 'postId', type: 'Path', required: true, description: 'Approved post ID.', defaultValue: 'post_demo_441' },
      { name: 'channels', type: 'Body', required: true, description: 'Publishing channels.', defaultValue: 'instagram,whatsapp_status' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "channels": ["instagram", "whatsapp_status"],
  "scheduledAt": "2026-06-15T12:00:00+03:00"
}`,
    responseExample: `{
  "postId": "post_demo_441",
  "status": "Scheduled",
  "channels": ["instagram", "whatsapp_status"]
}`,
    responseExamples: {
      '200': `{
  "postId": "post_demo_441",
  "status": "Scheduled",
  "channels": ["instagram", "whatsapp_status"]
}`,
      '202': `{
  "postId": "post_demo_441",
  "status": "Queued",
  "message": "Post accepted and queued for publishing at the scheduled time."
}`,
      ...sharedErrorExamples,
      '503': `{
  "error": "service_unavailable",
  "message": "The Instagram publishing gateway is temporarily unavailable.",
  "dependency": "instagram_api",
  "retryAfterSeconds": 60
}`
    }
  },
  {
    id: 'trigger-test',
    section: 'Automation Triggers',
    title: 'Test marketing trigger',
    method: 'POST',
    path: '/v1/modules/automation-triggers/triggers/{triggerId}/test',
    description: 'Runs the same simulation as the Marketing Triggers control room.',
    security: 'Requires automation trigger edit scope.',
    owner: 'Marketing',
    demoScreen: 'Marketing Triggers Control Room',
    params: [
      { name: 'triggerId', type: 'Path', required: true, description: 'Trigger ID.', defaultValue: 'trigger_reactivation' },
      { name: 'targetId', type: 'Body', required: true, description: 'Patient or lead ID.', defaultValue: 'patient_1001' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "targetType": "patient",
  "targetId": "patient_1001",
  "dryRun": true
}`,
    responseExample: `{
  "deliveryStatus": "Success",
  "dryRun": true,
  "messagePreview": "Your follow-up consultation is ready to book."
}`,
    responseExamples: {
      '200': `{
  "deliveryStatus": "Success",
  "dryRun": true,
  "messagePreview": "Your follow-up consultation is ready to book."
}`,
      '202': `{
  "deliveryStatus": "Queued",
  "dryRun": false,
  "message": "Trigger accepted and will fire asynchronously."
}`,
      ...sharedErrorExamples,
      '403': `{
  "error": "forbidden",
  "message": "The Automation Triggers module is disabled for this clinic.",
  "requiredScope": "triggers:edit",
  "moduleEnabled": false
}`
    }
  },

  {
    id: 'help',
    section: 'Help',
    title: 'Get contextual help',
    method: 'GET',
    path: '/v1/demo/help',
    description: 'Returns the Help content used to explain roles, daily workflow, and platform parts.',
    security: 'Bearer API key is required.',
    owner: 'All Teams',
    demoScreen: 'Help: How ClinicFlow Works',
    params: [
      { name: 'role', type: 'Query', description: 'Role-specific help context.', defaultValue: 'reception' },
      { name: 'section', type: 'Query', description: 'Optional demo section name.', defaultValue: 'Social CRM Core' }
    ],
    responseExample: `{
  "role": "reception",
  "summary": "Answer leads, update patient files, and book appointments.",
  "dailyFlow": [
    "Open Social CRM Core",
    "Review patient conversation",
    "Create or confirm appointment"
  ]
}`,
    responseExamples: {
      '200': `{
  "role": "reception",
  "summary": "Answer leads, update patient files, and book appointments.",
  "dailyFlow": [
    "Open Social CRM Core",
    "Review patient conversation",
    "Create or confirm appointment"
  ]
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'webhooks',
    section: 'Webhooks',
    title: 'Register webhook endpoint',
    method: 'POST',
    path: '/v1/webhooks/endpoints',
    description: 'Registers webhook events for lead creation, booking creation, CRM sync failures, and module health changes.',
    security: 'Requires webhook admin scope.',
    owner: 'Technical',
    demoScreen: 'API Docs / Integration Layer',
    params: [
      { name: 'url', type: 'Body', required: true, description: 'HTTPS endpoint.', defaultValue: 'https://clinic.example.com/webhooks/clinicflow' },
      { name: 'events', type: 'Body', required: true, description: 'Event names.', defaultValue: 'clinicflow.lead.created' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "url": "https://clinic.example.com/webhooks/clinicflow",
  "events": [
    "clinicflow.lead.created",
    "clinicflow.booking.created",
    "clinicflow.crm_sync.failed"
  ]
}`,
    responseExample: `{
  "webhookId": "wh_demo_555",
  "status": "active",
  "secret": "shown_once"
}`,
    responseExamples: {
      '200': `{
  "webhookId": "wh_demo_555",
  "status": "active",
  "secret": "shown_once"
}`,
      '202': `{
  "webhookId": "wh_demo_555",
  "status": "Pending Verification",
  "message": "A verification request has been sent to your endpoint."
}`,
      ...sharedErrorExamples,
      '409': `{
  "error": "conflict",
  "message": "A webhook for this URL is already registered.",
  "existingWebhookId": "wh_demo_554",
  "hint": "Use PATCH /v1/webhooks/endpoints/{id} to update the existing registration."
}`
    }
  },
  {
    id: 'fhir-patient-list',
    section: 'HL7 FHIR Standards',
    title: 'Search/List Patients',
    method: 'GET',
    path: '/fhir/Patient',
    description: 'Searches patient resources on the database and returns an HL7 FHIR Bundle containing Patient resource payloads matching filter criteria.',
    security: 'Bearer API key and X-Clinic-Id are required.',
    owner: 'All Clinicians',
    demoScreen: 'HL7 FHIR Patient Registry',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' },
      { name: 'gender', type: 'Query', description: 'Filter by gender (male | female).' }
    ],
    responseExample: `{
  "resourceType": "Bundle",
  "type": "searchset",
  "total": 1,
  "entry": [
    {
      "fullUrl": "https://api.clinicflow.sa/fhir/Patient/p1",
      "resource": {
        "resourceType": "Patient",
        "id": "p1",
        "active": true,
        "name": [
          { "use": "official", "text": "Yasmine Al-Saud" }
        ],
        "telecom": [
          { "system": "phone", "value": "+966 50 123 4567", "use": "mobile" }
        ],
        "gender": "female",
        "birthDate": "1998-01-01",
        "address": [
          { "use": "home", "city": "Riyadh", "country": "SA" }
        ]
      }
    }
  ]
}`
  },
  {
    id: 'fhir-patient-get',
    section: 'HL7 FHIR Standards',
    title: 'Read Patient Resource',
    method: 'GET',
    path: '/fhir/Patient/{id}',
    description: 'Retrieves a single Patient resource representation in HL7 FHIR format by patient UUID.',
    security: 'Bearer API key and X-Clinic-Id are required.',
    owner: 'All Clinicians',
    demoScreen: 'HL7 FHIR Patient Registry',
    params: [
      { name: 'id', type: 'Path', required: true, description: 'Patient UUID.', defaultValue: 'p1' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "resourceType": "Patient",
  "id": "p1",
  "active": true,
  "name": [
    { "use": "official", "text": "Yasmine Al-Saud" }
  ],
  "telecom": [
    { "system": "phone", "value": "+966 50 123 4567", "use": "mobile" },
    { "system": "email", "value": "yasmine.saud@gmail.sa", "use": "home" }
  ],
  "gender": "female",
  "birthDate": "1998-01-01",
  "address": [
    { "use": "home", "city": "Riyadh", "country": "SA" }
  ]
}`
  },
  {
    id: 'fhir-patient-create',
    section: 'HL7 FHIR Standards',
    title: 'Create Patient Resource',
    method: 'POST',
    path: '/fhir/Patient',
    description: 'Creates a new patient profile using a standard incoming HL7 FHIR Patient resource payload. Performs internal relational schema mapping automatically.',
    security: 'Requires patients write scope.',
    owner: 'Receptionist',
    demoScreen: 'HL7 FHIR Patient Registry',
    params: [
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    bodyType: 'application/json',
    bodyExample: `{
  "resourceType": "Patient",
  "active": true,
  "name": [
    { "use": "official", "text": "Khaled Al-Ghamdi" }
  ],
  "telecom": [
    { "system": "phone", "value": "+966 50 111 2222" }
  ],
  "gender": "male",
  "birthDate": "1994-05-12",
  "address": [
    { "city": "Riyadh" }
  ]
}`,
    responseExample: `{
  "success": true,
  "resourceType": "Patient",
  "id": "patient_fhir_987",
  "name": [
    { "text": "Khaled Al-Ghamdi" }
  ],
  "telecom": [
    { "system": "phone", "value": "+966 50 111 2222" }
  ],
  "gender": "male"
}`
  },
  {
    id: 'fhir-appointment-get',
    section: 'HL7 FHIR Standards',
    title: 'Read Appointment Resource',
    method: 'GET',
    path: '/fhir/Appointment/{id}',
    description: 'Retrieves a single HL7 FHIR Appointment resource representing a patient booking slot.',
    security: 'Bearer API key and X-Clinic-Id are required.',
    owner: 'Receptionist',
    demoScreen: 'HL7 FHIR Appointment Registry',
    params: [
      { name: 'id', type: 'Path', required: true, description: 'Appointment ID.', defaultValue: 'app1' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "resourceType": "Appointment",
  "id": "app1",
  "status": "booked",
  "description": "Room 102 (Aesthetic Wing)",
  "start": "2026-05-29T18:00:00+03:00",
  "end": "2026-05-29T18:30:00+03:00",
  "serviceType": [
    {
      "text": "Hollywood Smile Adjustment",
      "coding": [
        { "system": "http://snomed.info/sct", "display": "Hollywood Smile Adjustment" }
      ]
    }
  ],
  "participant": [
    { "actor": { "reference": "Patient/p1", "display": "Yasmine Al-Saud" }, "status": "accepted" },
    { "actor": { "reference": "Practitioner/dr._sarah_al-ahmad", "display": "Dr. Sarah Al-Ahmad" }, "status": "accepted" }
  ]
}`
  },
  {
    id: 'fhir-encounter-get',
    section: 'HL7 FHIR Standards',
    title: 'Read Encounter Resource',
    method: 'GET',
    path: '/fhir/Encounter/{id}',
    description: 'Retrieves a single clinical Encounter resource representing a treatment visit history.',
    security: 'Bearer API key and X-Clinic-Id are required.',
    owner: 'Nurse',
    demoScreen: 'HL7 FHIR Encounter Registry',
    params: [
      { name: 'id', type: 'Path', required: true, description: 'Visit/Encounter ID.', defaultValue: 'v1_1' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "resourceType": "Encounter",
  "id": "v1_1",
  "status": "finished",
  "class": {
    "system": "http://terminology.hl7.org/CodeSystem/v3-ActCode",
    "code": "AMB",
    "display": "ambulatory"
  },
  "subject": {
    "reference": "Patient/p1",
    "display": "Yasmine Al-Saud"
  },
  "participant": [
    {
      "individual": {
        "reference": "Practitioner/dr._sarah_al-ahmad",
        "display": "Dr. Sarah Al-Ahmad"
      }
    }
  ],
  "period": {
    "start": "2026-02-15T09:00:00+03:00"
  },
  "reasonCode": [
    { "text": "Detailed diagnostic, discussed veneers and whitening packages." }
  ]
}`
  }
];

const basicDocs: EndpointDoc[] = [
  {
    id: 'getting-started',
    section: 'Getting Started',
    title: 'Getting Started',
    method: 'GET',
    path: '/v1/docs/getting-started',
    status: 'NEW',
    description: 'Start here to understand the base URL, tenant headers, demo token, and the shortest path to testing ClinicFlow APIs.',
    security: 'No production credential is needed for the demo console. Use demo_api_key_123 to simulate an authenticated request.',
    owner: 'Developers',
    demoScreen: 'API Documentation Portal',
    params: [
      { name: 'environment', type: 'Query', description: 'api or sandbox environment.', defaultValue: 'sandbox' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant used for all scoped requests.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "baseUrls": {
    "production": "https://api.clinicflow.ai",
    "sandbox": "https://sandbox.clinicflow.ai"
  },
  "minimumHeaders": [
    "Authorization: Bearer <api_key>",
    "X-Clinic-Id: riyadh_dental"
  ],
  "recommendedFirstCalls": [
    "GET /v1/demo/platform-sections",
    "GET /v1/demo/roles",
    "GET /v1/demo/help"
  ]
}`,
    responseExamples: {
      '200': `{
  "baseUrls": {
    "production": "https://api.clinicflow.ai",
    "sandbox": "https://sandbox.clinicflow.ai"
  },
  "minimumHeaders": [
    "Authorization: Bearer <api_key>",
    "X-Clinic-Id: riyadh_dental"
  ],
  "recommendedFirstCalls": [
    "GET /v1/demo/platform-sections",
    "GET /v1/demo/roles",
    "GET /v1/demo/help"
  ]
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'authentication',
    section: 'Authentication',
    title: 'APISIX & Logto Security Strategy',
    method: 'GET',
    path: '/v1/docs/authentication',
    status: 'UPDATED',
    description: 'Explains the APISIX Gateway JWT validation system verified dynamically via Logto dynamic JWKS token endpoints.',
    security: 'All module endpoints route via APISIX and require Bearer tokens derived from Logto OAuth grants.',
    owner: 'Developers',
    demoScreen: 'API Documentation Portal',
    params: [
      { name: 'Authorization', type: 'Header', required: true, description: 'Logto JWT token.', defaultValue: 'Bearer demo_api_key_123' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Tenant clinic boundary identifier.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "apiGateway": "Apache APISIX / 3.x",
  "identityProvider": "Logto Auth Core",
  "integrationDetails": {
    "jwksUri": "https://auth.clinicflow.ai/oidc/jwks",
    "tokenIntrospectionSupported": true,
    "jwtValidationPluginEnabled": true
  },
  "tokenClaims": {
    "iss": "https://auth.clinicflow.ai/oidc",
    "sub": "user_naseem_123",
    "aud": "https://api.clinicflow.ai",
    "exp": 1780304522,
    "client_id": "clinicflow_dashboard_app",
    "scopes": [
      "patients:read",
      "patients:write",
      "appointments:write",
      "family:read",
      "family:write",
      "analytics:read",
      "intake:write"
    ],
    "roles": [
      "receptionist",
      "clinic_manager"
    ]
  }
}`,
    responseExamples: {
      '200': `{
  "apiGateway": "Apache APISIX / 3.x",
  "identityProvider": "Logto Auth Core",
  "integrationDetails": {
    "jwksUri": "https://auth.clinicflow.ai/oidc/jwks",
    "tokenIntrospectionSupported": true,
    "jwtValidationPluginEnabled": true
  },
  "tokenClaims": {
    "iss": "https://auth.clinicflow.ai/oidc",
    "sub": "user_naseem_123",
    "aud": "https://api.clinicflow.ai",
    "exp": 1780304522,
    "client_id": "clinicflow_dashboard_app",
    "scopes": [
      "patients:read",
      "patients:write",
      "appointments:write",
      "family:read",
      "family:write",
      "analytics:read",
      "intake:write"
    ],
    "roles": [
      "receptionist",
      "clinic_manager"
    ]
  }
}`,
      ...sharedErrorExamples,
      '401': `{
  "error": "unauthorized",
  "message": "The provided Bearer token is expired or its signature verification failed against Logto JWKS endpoint.",
  "hint": "Request a fresh access token from the OAuth authorization server."
}`
    }
  },
  {
    id: 'module-contract',
    section: 'Module Contract',
    title: 'Module Contract',
    method: 'GET',
    path: '/v1/docs/module-contract',
    description: 'Defines how ClinicFlow modules are enabled per clinic, checked for health, and exposed as API surfaces.',
    security: 'Module configuration requires clinic owner or technical admin access.',
    owner: 'Technical',
    demoScreen: 'Platform Sections',
    params: [
      { name: 'module', type: 'Query', description: 'Optional module slug.', defaultValue: 'crm-sync' },
      { name: 'X-Clinic-Id', type: 'Header', required: true, description: 'Clinic tenant ID.', defaultValue: 'riyadh_dental' }
    ],
    responseExample: `{
  "moduleContract": {
    "enabled": true,
    "readOnlyWhenDisabled": true,
    "hasHealthCheck": true,
    "hasAuditLog": true,
    "failureWebhookSupported": true
  },
  "healthEndpoint": "GET /v1/modules/{module}/health",
  "configurationEndpoint": "PATCH /v1/clinics/{clinicId}/modules/{module}"
}`,
    responseExamples: {
      '200': `{
  "moduleContract": {
    "enabled": true,
    "readOnlyWhenDisabled": true,
    "hasHealthCheck": true,
    "hasAuditLog": true,
    "failureWebhookSupported": true
  },
  "healthEndpoint": "GET /v1/modules/{module}/health",
  "configurationEndpoint": "PATCH /v1/clinics/{clinicId}/modules/{module}"
}`,
      ...sharedErrorExamples
    }
  },
  {
    id: 'errors-status-codes',
    section: 'Errors & Status Codes',
    title: 'Errors & Status Codes',
    method: 'GET',
    path: '/v1/docs/errors',
    description: 'Documents the success, validation, authentication, module, conflict, consent, and integration failure responses used across the API.',
    security: 'Error response shape is consistent across authenticated module endpoints.',
    owner: 'Developers',
    demoScreen: 'API Documentation Portal',
    params: [
      { name: 'status', type: 'Query', description: 'Optional status code lookup.', defaultValue: '422' }
    ],
    responseExample: `{
  "codes": {
    "200": "Request succeeded.",
    "202": "Accepted for async processing.",
    "400": "Validation failed.",
    "401": "Missing or invalid API key.",
    "403": "Module disabled or missing scope.",
    "409": "Duplicate object or CRM conflict.",
    "422": "Business rule blocked the action, such as missing patient consent.",
    "503": "Downstream CRM, scheduler, or social network unavailable."
  },
  "errorShape": {
    "error": "validation_failed",
    "message": "One or more fields are invalid.",
    "fields": [{ "name": "patientId", "reason": "required" }]
  }
}`,
    responseExamples: {
      '200': `{
  "codes": {
    "200": "Request succeeded.",
    "202": "Accepted for async processing.",
    "400": "Validation failed.",
    "401": "Missing or invalid API key.",
    "403": "Module disabled or missing scope.",
    "409": "Duplicate object or CRM conflict.",
    "422": "Business rule blocked the action, such as missing patient consent.",
    "503": "Downstream CRM, scheduler, or social network unavailable."
  },
  "errorShape": {
    "error": "validation_failed",
    "message": "One or more fields are invalid.",
    "fields": [{ "name": "patientId", "reason": "required" }]
  }
}`,
      ...sharedErrorExamples
    }
  }
];

const basics = [
  { id: 'getting-started', label: 'Getting Started', icon: FileText },
  { id: 'authentication', label: 'Authentication', icon: KeyRound },
  { id: 'module-contract', label: 'Module Contract', icon: Database },
  { id: 'errors-status-codes', label: 'Errors & Status Codes', icon: Activity }
];

const statusCodes = ['200', '202', '400', '401', '403', '409', '422', '503'];

const statusCodeDescriptions: Record<string, string> = {
  '200': 'OK',
  '202': 'Accepted',
  '400': 'Bad Request',
  '401': 'Unauthorized',
  '403': 'Forbidden',
  '409': 'Conflict',
  '422': 'Unprocessable',
  '503': 'Unavailable'
};

const getParamDefaults = (endpoint: EndpointDoc) =>
  endpoint.params.reduce<Record<string, string>>((acc, param) => {
    acc[param.name] = param.defaultValue || '';
    return acc;
  }, {});

const safeJson = (value: string) => {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const buildResponse = (endpoint: EndpointDoc, paramValues: Record<string, string>, bodyText: string, token: string, baseUrl: string) => {
  const base = safeJson(endpoint.responseExample);
  return {
    ok: true,
    status: endpoint.method === 'POST' ? 202 : 200,
    requestId: `req_${endpoint.id}_${Date.now().toString().slice(-5)}`,
    elapsedMs: Math.floor(90 + Math.random() * 160),
    endpoint: {
      method: endpoint.method,
      url: `${baseUrl}${endpoint.path}`,
      demoScreen: endpoint.demoScreen,
      owner: endpoint.owner
    },
    auth: {
      tokenAccepted: token.trim().length > 0,
      clinicId: paramValues['X-Clinic-Id'] || 'riyadh_dental'
    },
    submitted: endpoint.bodyExample ? safeJson(bodyText) : paramValues,
    result: base
  };
};

interface ApiDocsViewProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function ApiDocsView({ theme, toggleTheme }: ApiDocsViewProps) {
  const docs = useMemo(() => [...basicDocs, ...endpoints], []);
  const [selectedId, setSelectedId] = useState(basicDocs[0].id);
  const [query, setQuery] = useState('');
  const [token, setToken] = useState('demo_api_key_123');
  const [baseUrl, setBaseUrl] = useState('https://api.clinicflow.ai');
  const [paramValues, setParamValues] = useState<Record<string, string>>(getParamDefaults(basicDocs[0]));
  const [bodyText, setBodyText] = useState(basicDocs[0].bodyExample || '');
  const [tryResult, setTryResult] = useState('');
  const [activePanel, setActivePanel] = useState<'try' | 'response'>('try');
  const [isLeftSidebarCollapsed, setIsLeftSidebarCollapsed] = useState(false);
  const [isRightSidebarCollapsed, setIsRightSidebarCollapsed] = useState(false);
  const [selectedStatusCode, setSelectedStatusCode] = useState('200');

  const pageThemeClasses = theme === 'dark'
    ? 'bg-slate-950 text-slate-100'
    : 'bg-[radial-gradient(circle_at_top_left,#e8f2ff,transparent_34%),linear-gradient(135deg,#f8fbff,#f7efff)] text-slate-900';
  const headerThemeClass = theme === 'dark'
    ? 'border-slate-800 bg-slate-950/95 text-slate-200'
    : 'border-slate-200 bg-white text-slate-900';
  const sidebarThemeClass = theme === 'dark'
    ? 'border-slate-800 bg-slate-950'
    : 'border-slate-200 bg-white';
  const mainThemeClass = theme === 'dark'
    ? 'bg-slate-950 text-slate-100'
    : 'bg-white text-slate-900';
  const rightSidebarThemeClass = theme === 'dark'
    ? 'border-slate-800 bg-slate-950'
    : 'border-slate-200 bg-white';
  const inputThemeClass = theme === 'dark'
    ? 'bg-slate-900 border-slate-700 text-slate-100 placeholder-slate-500 focus:border-teal-400'
    : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-teal-400';
  const mutedTextClass = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const mutedSubtleTextClass = theme === 'dark' ? 'text-slate-500' : 'text-slate-600';
  const headingClass = theme === 'dark' ? 'text-slate-100' : 'text-slate-950';
  const sectionHeaderTextClass = theme === 'dark' ? 'text-slate-200' : 'text-slate-800';
  const cardBorderClass = theme === 'dark' ? 'border-slate-800' : 'border-slate-200';
  const cardBgClass = theme === 'dark' ? 'bg-slate-950' : 'bg-white';
  const breadcrumbTextClass = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';
  const codePanelClass = theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-950';
  const resultBadgeClass = theme === 'dark' ? 'bg-emerald-900/30 text-emerald-200' : 'bg-emerald-100 text-emerald-800';
  const webhookHeaderTextClass = theme === 'dark' ? 'text-teal-100' : 'text-teal-800';
  const webhookSubTextClass = theme === 'dark' ? 'text-teal-200' : 'text-teal-700';

  const selected = docs.find(endpoint => endpoint.id === selectedId) || basicDocs[0];
  const isBasicDoc = basicDocs.some(doc => doc.id === selected.id);
  const layoutClass = isLeftSidebarCollapsed && isRightSidebarCollapsed
    ? 'lg:grid-cols-[minmax(0,1fr)]'
    : isLeftSidebarCollapsed
      ? 'lg:grid-cols-[minmax(0,1fr)_390px]'
      : isRightSidebarCollapsed
        ? 'lg:grid-cols-[330px_minmax(0,1fr)]'
        : 'lg:grid-cols-[330px_minmax(0,1fr)_390px]';

  useEffect(() => {
    setParamValues(getParamDefaults(selected));
    setBodyText(selected.bodyExample || '');
    setTryResult('');
    setActivePanel('try');
    setSelectedStatusCode('200');
  }, [selectedId, selected]);

  const groupedEndpoints = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return sections.map(section => ({
      section,
      items: endpoints.filter(endpoint => {
        const matchesSection = endpoint.section === section;
        const matchesQuery = !lowerQuery || `${endpoint.title} ${endpoint.path} ${endpoint.description} ${endpoint.demoScreen}`.toLowerCase().includes(lowerQuery);
        return matchesSection && matchesQuery;
      })
    }));
  }, [query]);

  const filteredBasics = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return basicDocs.filter(doc => !lowerQuery || `${doc.title} ${doc.description} ${doc.path}`.toLowerCase().includes(lowerQuery));
  }, [query]);

  const renderedPath = selected.params
    .filter(param => param.type === 'Path')
    .reduce((path, param) => path.replace(`{${param.name}}`, paramValues[param.name] || `{${param.name}}`), selected.path);

  const queryString = selected.params
    .filter(param => param.type === 'Query' && paramValues[param.name])
    .map(param => `${encodeURIComponent(param.name)}=${encodeURIComponent(paramValues[param.name])}`)
    .join('&');

  const fullUrl = `${baseUrl}${renderedPath}${queryString ? `?${queryString}` : ''}`;

  const codeSample = `const response = await fetch('${fullUrl}', {
  method: '${selected.method}',
  headers: {
    'Authorization': 'Bearer ${token || '<api_key>'}',
    'X-Clinic-Id': '${paramValues['X-Clinic-Id'] || 'riyadh_dental'}',
    'Content-Type': '${selected.bodyType || 'application/json'}'
  }${selected.bodyExample ? `,
  body: JSON.stringify(${bodyText})` : ''}
});

const data = await response.json();`;

  const runTryIt = () => {
    const response = buildResponse(selected, paramValues, bodyText, token, baseUrl);
    setTryResult(JSON.stringify(response, null, 2));
    setActivePanel('response');
  };

  return (
    <div className={`min-h-screen p-4 transition-colors duration-200 md:p-8 ${pageThemeClasses}`}>
      <div className={`mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1540px] flex-col overflow-hidden rounded-[28px] border border-white/80 shadow-2xl shadow-slate-300/40 ${theme === 'dark' ? 'bg-slate-950' : 'bg-white'}`}>
        <header className={`sticky top-0 z-40 border-b backdrop-blur-sm ${headerThemeClass}`}>
          <div className="flex flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-6">
              <a href="/" className={`text-2xl font-black tracking-tight ${theme === 'dark' ? 'text-teal-300' : 'text-teal-700'}`}>
                Clinic<span className={theme === 'dark' ? 'text-slate-100' : 'text-slate-950'}>Flow</span>
              </a>
            </div>
            <div className={`flex flex-wrap items-center gap-2 text-sm font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
              <button
                type="button"
                onClick={() => setIsLeftSidebarCollapsed(prev => !prev)}
                title={isLeftSidebarCollapsed ? 'Expand tree navigator' : 'Collapse tree navigator'}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${isLeftSidebarCollapsed ? 'border-teal-200 bg-teal-50 text-teal-700' : theme === 'dark' ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <ChevronRight className={`h-4 w-4 transition-transform ${isLeftSidebarCollapsed ? '' : 'rotate-180'}`} />
                <span className="hidden sm:inline">Tree</span>
              </button>
              <button
                type="button"
                onClick={() => setIsRightSidebarCollapsed(prev => !prev)}
                title={isRightSidebarCollapsed ? 'Expand API console' : 'Collapse API console'}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${isRightSidebarCollapsed ? 'border-teal-200 bg-teal-50 text-teal-700' : theme === 'dark' ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <Terminal className="h-4 w-4" />
                <span className="hidden sm:inline">Console</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                  theme === 'dark'
                    ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-white" />}
                <span className="hidden sm:inline">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
              <Bell className="h-5 w-5 text-slate-500" />
              <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}>English</span>
            </div>
          </div>
          <div className={`flex items-center justify-between border-t ${cardBorderClass} px-6 py-3 text-sm ${breadcrumbTextClass}`}>
            <div className="flex flex-wrap items-center gap-2">
              <Home className="h-4 w-4" />
              <ChevronRight className="h-4 w-4" />
              <span>Help Center</span>
              <ChevronRight className="h-4 w-4" />
              <span>Developers</span>
              <ChevronRight className="h-4 w-4" />
              <span className={`font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{selected.section}</span>
              {!isBasicDoc && (
                <>
                  <ChevronRight className="h-4 w-4" />
                  <span className={`font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{selected.title}</span>
                </>
              )}
            </div>
          </div>
        </header>

        <div className={`grid min-h-0 flex-1 grid-cols-1 ${layoutClass}`}>
          {!isLeftSidebarCollapsed && (
          <aside className={`border-b p-6 lg:border-b-0 lg:border-r ${sidebarThemeClass}`}>
            <label className="relative block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" className={`w-full rounded-xl px-10 py-3 pr-20 text-sm outline-none ${inputThemeClass}`} />
              <span className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-bold ${theme === 'dark' ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>CTRL + K</span>
            </label>
            <div className="mt-8 space-y-7">
              <div>
                <div className={`mb-3 text-xs font-black uppercase tracking-wider ${mutedTextClass}`}>Basics</div>
                <div className="space-y-1">
                  {filteredBasics.map(({ id, title }) => {
                    const basic = basics.find(item => item.id === id);
                    const Icon = basic?.icon || FileText;
                    return (
                    <button
                      key={id}
                      onClick={() => setSelectedId(id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm font-bold ${
                        selected.id === id
                          ? theme === 'dark'
                            ? 'bg-teal-500/10 text-teal-200'
                            : 'bg-teal-50 text-slate-950'
                          : theme === 'dark'
                            ? 'text-slate-300 hover:bg-slate-900'
                            : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <ChevronRight className="h-4 w-4" />
                      <Icon className={`h-4 w-4 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`} />
                      {title}
                    </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className={`mb-3 text-xs font-black uppercase tracking-wider ${mutedTextClass}`}>Interactive Demo APIs</div>
                <div className="space-y-3">
                  {groupedEndpoints.map(group => group.items.length > 0 && (
                    <div key={group.section}>
                      <button className={`mb-1 flex items-center gap-2 text-sm font-black ${sectionHeaderTextClass}`}>
                        <ChevronDown className="h-4 w-4" />
                        {group.section}
                      </button>
                      <div className={`ml-4 space-y-1 border-l ${cardBorderClass} pl-4`}>
                        {group.items.map(endpoint => (
                          <button
                            key={endpoint.id}
                            onClick={() => setSelectedId(endpoint.id)}
                            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm ${
                              selected.id === endpoint.id
                                ? theme === 'dark'
                                  ? 'bg-teal-500/10 text-teal-200'
                                  : 'bg-teal-50 text-slate-950'
                                : theme === 'dark'
                                  ? 'text-slate-300 hover:bg-slate-900'
                                  : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span className={`rounded border px-2 py-0.5 text-[10px] font-black ${methodStyles[endpoint.method]}`}>{endpoint.method}</span>
                            <span className="min-w-0 flex-1 truncate">{endpoint.title}</span>
                            {endpoint.status && <span className={`rounded px-2 py-0.5 text-[10px] font-black ${endpoint.status === 'NEW' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>{endpoint.status}</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
          )}

          <main className={`min-w-0 overflow-y-auto p-6 lg:p-10 ${mainThemeClass}`}>
            <div className="flex items-start justify-between gap-6">
              <div>
                <h1 className={`text-3xl font-black tracking-tight ${headingClass}`}>{selected.title}</h1>
                <div className={`mt-4 flex flex-wrap items-center gap-3 text-sm ${mutedTextClass}`}>
                  {selected.status && <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-black text-amber-800">{selected.status}</span>}
                  <span>Published on Jun 11, 2026</span>
                  <span>•</span>
                  <span>Updated on Jun 11, 2026</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${theme === 'dark' ? 'bg-teal-900/40 text-teal-200' : 'bg-teal-50 text-teal-700'}`}>{selected.demoScreen}</span>
                </div>
              </div>
              <div className={`flex items-center gap-3 ${mutedTextClass}`}>
                <Copy className="h-5 w-5" />
                <span className="text-xl font-bold">...</span>
              </div>
            </div>

            <div className={`mt-7 rounded-xl border-2 p-4 ${theme === 'dark' ? 'border-emerald-700 bg-emerald-500/10 text-emerald-200' : 'border-emerald-200 bg-emerald-50/40 text-slate-900'}`}>
              <span className={`mr-4 rounded border px-3 py-1 text-xs font-black ${methodStyles[selected.method]}`}>{selected.method}</span>
              <code className={`break-all text-sm font-bold ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{fullUrl}</code>
            </div>
            <p className={`mt-6 text-sm leading-7 ${mutedTextClass}`}>{selected.description}</p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className={`rounded-xl border ${cardBorderClass} p-5 ${cardBgClass}`}>
                <h2 className={`flex items-center gap-2 text-lg font-black ${headingClass}`}><ShieldCheck className="h-5 w-5 text-teal-500" /> Security</h2>
                <p className={`mt-3 text-sm ${mutedSubtleTextClass}`}>
                  Header parameter name <code className="rounded bg-rose-50 px-2 py-1 text-xs font-bold text-rose-600">Authorization</code> and <code className={`rounded px-2 py-1 text-xs font-bold ${theme === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>X-Clinic-Id</code>.
                </p>
                <p className={`mt-2 text-sm ${mutedSubtleTextClass}`}>{selected.security}</p>
              </div>
              <div className={`rounded-xl border ${cardBorderClass} p-5 ${cardBgClass}`}>
                <h2 className={`text-lg font-black ${headingClass}`}>Demo Mapping</h2>
                <p className={`mt-3 text-sm leading-6 ${mutedSubtleTextClass}`}>This endpoint powers <strong>{selected.demoScreen}</strong> and is owned by <strong>{selected.owner}</strong>.</p>
              </div>
            </div>

            <div className="mt-8">
              <h2 className={`text-xl font-black ${headingClass}`}>Parameters</h2>
              <div className="mt-4 space-y-3">
                {selected.params.map(param => (
                  <div key={param.name} className={`rounded-xl border ${cardBorderClass} p-5 ${cardBgClass}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-black ${headingClass}`}>{param.name}</span>
                      <span className={`rounded px-2 py-1 text-xs font-bold ${theme === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>{param.type}</span>
                      {param.required && <span className="rounded bg-rose-50 px-2 py-1 text-xs font-bold text-rose-600">Required</span>}
                    </div>
                    <p className={`mt-2 text-sm ${mutedSubtleTextClass}`}>{param.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <h2 className={`text-xl font-black ${headingClass}`}>Responses</h2>
              <div className={`mt-4 flex flex-wrap items-center gap-7 border-b ${cardBorderClass} text-sm font-black`}>
                {statusCodes.map((code, index) => {
                  const hasExample = !!(selected.responseExamples && selected.responseExamples[code]);
                  const isActive = selectedStatusCode === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setSelectedStatusCode(code)}
                      title={statusCodeDescriptions[code]}
                      className={`pb-3 transition-colors ${
                        isActive
                          ? 'border-b-4 border-teal-600 text-teal-600'
                          : hasExample
                            ? theme === 'dark'
                              ? 'text-slate-300 hover:text-slate-100 cursor-pointer'
                              : 'text-slate-600 hover:text-slate-900 cursor-pointer'
                            : 'text-slate-500 cursor-not-allowed opacity-50'
                      }`}
                      disabled={!hasExample}
                    >
                      <span className={`mr-2 inline-block h-3 w-3 rounded-full ${
                        index < 2
                          ? (isActive ? 'bg-emerald-500' : 'bg-emerald-400')
                          : (isActive ? 'bg-rose-500' : 'bg-rose-400')
                      }`} />
                      {code}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  parseInt(selectedStatusCode) < 300
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    parseInt(selectedStatusCode) < 300 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`} />
                  {selectedStatusCode} {statusCodeDescriptions[selectedStatusCode]}
                </span>
                <span className={`text-xs ${mutedTextClass}`}>{statusCodeDescriptions[selectedStatusCode]}</span>
              </div>
              <pre className={`mt-3 overflow-x-auto rounded-xl p-5 text-xs leading-6 ${codePanelClass}`}>
                {(selected.responseExamples && selected.responseExamples[selectedStatusCode])
                  ? selected.responseExamples[selectedStatusCode]
                  : selected.responseExample}
              </pre>
            </div>
          </main>

          {!isRightSidebarCollapsed && (
          <aside className={`border-t p-6 lg:border-l lg:border-t-0 ${rightSidebarThemeClass}`}>
            <select className={`w-full rounded-xl border ${cardBorderClass} ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-800'} px-4 py-3 text-sm font-bold outline-none`}>
              <option>JavaScript</option>
              <option>Python</option>
              <option>cURL</option>
            </select>

            <div className={`mt-5 rounded-xl ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}`}>
              <div className={`flex items-center justify-between px-5 py-4 text-sm font-black ${theme === 'dark' ? 'text-slate-100' : 'text-slate-800'}`}>
                <Copy className="h-5 w-5" />
              </div>
            </div>

            <div className={`mt-6 flex border-b ${cardBorderClass} text-sm font-black`}>
              <button onClick={() => setActivePanel('try')} className={`flex items-center gap-2 px-4 py-3 ${activePanel === 'try' ? 'border-b-4 border-teal-600 text-teal-600' : theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                <Play className="h-4 w-4" />
                TRY IT
              </button>
              <button onClick={() => setActivePanel('response')} className={`flex items-center gap-2 px-4 py-3 ${activePanel === 'response' ? 'border-b-4 border-teal-600 text-teal-600' : theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                <Terminal className="h-4 w-4" />
                RESPONSE
              </button>
            </div>

            {activePanel === 'try' ? (
              <>
                <div className="mt-5 space-y-5">
                  <label className="block">
                    <span className={`text-sm font-bold ${headingClass}`}>Token*</span>
                    <input value={token} onChange={(event) => setToken(event.target.value)} placeholder="API Token" className={`mt-2 w-full rounded-xl border ${cardBorderClass} ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'} px-4 py-3 text-sm outline-none focus:border-teal-400`} />
                  </label>
                  <label className="block">
                    <span className={`text-sm font-bold ${headingClass}`}>URL</span>
                    <select value={baseUrl} onChange={(event) => setBaseUrl(event.target.value)} className={`mt-2 w-full rounded-xl border ${cardBorderClass} ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'} px-4 py-3 text-sm outline-none focus:border-teal-400`}>
                      <option>https://api.clinicflow.ai</option>
                      <option>https://sandbox.clinicflow.ai</option>
                    </select>
                  </label>
                </div>

                <div className="mt-8">
                  <h3 className={`text-sm font-black uppercase tracking-wider ${mutedTextClass}`}>Parameters</h3>
                  <div className="mt-4 space-y-4">
                    {selected.params.map(param => (
                      <label key={param.name} className="block">
                        <span className={`text-sm font-bold ${headingClass}`}>{param.name}{param.required ? '*' : ''}</span>
                        <input
                          value={paramValues[param.name] || ''}
                          onChange={(event) => setParamValues(prev => ({ ...prev, [param.name]: event.target.value }))}
                          placeholder={param.type.toLowerCase()}
                          className={`mt-2 w-full rounded-xl border ${cardBorderClass} ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'} px-4 py-2.5 text-sm outline-none focus:border-teal-400`}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {selected.bodyExample && (
                  <div className="mt-8">
                    <div className="mb-3 flex items-center justify-between text-sm">
                      <h3 className={`font-black uppercase tracking-wider ${mutedTextClass}`}>Body</h3>
                      <span className={`font-bold ${headingClass}`}>{selected.bodyType}</span>
                    </div>
                    <textarea value={bodyText} onChange={(event) => setBodyText(event.target.value)} rows={10} className={`w-full rounded-xl p-5 font-mono text-xs leading-6 outline-none ring-2 ring-transparent focus:ring-teal-400 ${theme === 'dark' ? 'bg-slate-950 text-slate-100 border border-slate-800' : 'bg-slate-100 text-slate-900 border border-slate-200'}`} />
                  </div>
                )}

                <button onClick={runTryIt} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-black text-white hover:bg-teal-700">
                  <Play className="h-4 w-4" />
                  Send Demo Request
                </button>
              </>
            ) : (
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className={`font-black uppercase tracking-wider ${mutedTextClass}`}>Live Demo Response</span>
                  <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-black text-emerald-700">{tryResult ? 'READY' : 'WAITING'}</span>
                </div>
                <pre className={`max-h-[520px] overflow-auto rounded-xl p-5 text-xs leading-6 ${codePanelClass}`}>{tryResult || 'Click TRY IT, adjust fields if needed, then Send Demo Request.'}</pre>
              </div>
            )}

            <div className="mt-8">
              <h3 className={`mb-3 flex items-center gap-2 text-sm font-black uppercase tracking-wider ${mutedTextClass}`}>
                <Code2 className="h-4 w-4" />
                Example Request
              </h3>
              <pre className={`max-h-80 overflow-auto rounded-xl p-5 text-xs leading-6 ${codePanelClass}`}>{codeSample}</pre>
            </div>

            <div className={`mt-8 rounded-xl border p-4 ${theme === 'dark' ? 'border-teal-800 bg-teal-900/20 text-teal-100' : 'border-teal-100 bg-teal-50 text-slate-900'}`}>
              <h3 className={`flex items-center gap-2 text-sm font-black ${webhookHeaderTextClass}`}><Webhook className="h-4 w-4" /> Webhook Events</h3>
              <p className={`mt-2 text-xs leading-5 ${webhookSubTextClass}`}>clinicflow.lead.created, clinicflow.booking.created, clinicflow.crm_sync.failed, clinicflow.module.health_degraded</p>
            </div>
          </aside>
          )}
        </div>
      </div>
    </div>
  );
}
