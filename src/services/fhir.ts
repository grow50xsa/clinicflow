/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PatientCRM, Appointment, VisitHistory } from '../types';

// Standard HL7 FHIR R4 interfaces for light type safety
export interface FHIRResource {
  resourceType: string;
  id?: string;
  meta?: {
    versionId?: string;
    lastUpdated?: string;
    profile?: string[];
  };
}

export interface FHIRPatient extends FHIRResource {
  resourceType: 'Patient';
  active: boolean;
  name: Array<{
    use?: string;
    text: string;
    family?: string;
    given?: string[];
  }>;
  telecom: Array<{
    system: 'phone' | 'email' | 'other';
    value: string;
    use?: string;
  }>;
  gender: 'male' | 'female' | 'other' | 'unknown';
  birthDate?: string; // Estimated based on age
  address?: Array<{
    use?: string;
    city: string;
    country: string;
  }>;
  extension?: Array<{
    url: string;
    valueString?: string;
    valueDecimal?: number;
  }>;
}

export interface FHIRAppointment extends FHIRResource {
  resourceType: 'Appointment';
  status: 'proposed' | 'pending' | 'booked' | 'arrived' | 'fulfilled' | 'cancelled' | 'noshow' | 'entered-in-error';
  serviceType?: Array<{
    coding: Array<{
      system?: string;
      code?: string;
      display: string;
    }>;
    text?: string;
  }>;
  description?: string;
  start: string;
  end: string;
  participant: Array<{
    actor: {
      reference: string; // Patient/p1 or Practitioner/dr_sarah
      display: string;
    };
    status: 'accepted' | 'declined' | 'tentative' | 'needs-action';
  }>;
}

export interface FHIREncounter extends FHIRResource {
  resourceType: 'Encounter';
  status: 'planned' | 'arrived' | 'triaged' | 'in-progress' | 'onleave' | 'finished' | 'cancelled' | 'entered-in-error';
  class: {
    system: string;
    code: string;
    display: string;
  };
  subject: {
    reference: string;
    display: string;
  };
  participant: Array<{
    individual: {
      reference: string;
      display: string;
    };
  }>;
  period: {
    start: string;
  };
  reasonCode?: Array<{
    text: string;
  }>;
}

/**
 * Maps a local ClinicFlow PatientCRM profile to an HL7 FHIR R4 Patient JSON object.
 */
export function convertToFHIRPatient(patient: PatientCRM): FHIRPatient {
  // Estimate birthDate from age (approximate)
  const currentYear = new Date().getFullYear();
  const birthYear = currentYear - patient.demographics.age;
  const estimatedBirthDate = `${birthYear}-01-01`;

  const fhirPatient: FHIRPatient = {
    resourceType: 'Patient',
    id: patient.id,
    active: true,
    name: [
      {
        use: 'official',
        text: patient.demographics.name,
      }
    ],
    telecom: [
      {
        system: 'phone',
        value: patient.demographics.whatsapp,
        use: 'mobile'
      },
      {
        system: 'email',
        value: patient.demographics.email,
        use: 'home'
      }
    ],
    gender: patient.demographics.gender.toLowerCase() as 'male' | 'female',
    birthDate: estimatedBirthDate,
    address: [
      {
        use: 'home',
        city: patient.demographics.city,
        country: 'SA' // Saudi Arabia default
      }
    ],
    extension: [
      {
        url: 'http://clinicflow.sa/fhir/StructureDefinition/patient-total-payments',
        valueDecimal: patient.totalPayments
      },
      {
        url: 'http://clinicflow.sa/fhir/StructureDefinition/patient-visits-count',
        valueDecimal: patient.visitsCount
      },
      {
        url: 'http://clinicflow.sa/fhir/StructureDefinition/patient-favorite-services',
        valueString: patient.favoriteServices.join(', ')
      }
    ]
  };

  return fhirPatient;
}

/**
 * Maps an incoming HL7 FHIR Patient JSON object back to a partial PatientCRM object.
 */
export function convertFromFHIRPatient(fhir: any): Partial<PatientCRM> {
  const name = fhir.name?.[0]?.text || fhir.name?.[0]?.family || 'Unknown Patient';
  
  let age = 30; // default fallback
  if (fhir.birthDate) {
    const birthYear = new Date(fhir.birthDate).getFullYear();
    if (!isNaN(birthYear)) {
      age = new Date().getFullYear() - birthYear;
    }
  }

  let gender: 'Male' | 'Female' = 'Female';
  if (fhir.gender === 'male') {
    gender = 'Male';
  }

  const phoneObj = fhir.telecom?.find((t: any) => t.system === 'phone');
  const emailObj = fhir.telecom?.find((t: any) => t.system === 'email');
  const whatsapp = phoneObj?.value || '+966 50 000 0000';
  const email = emailObj?.value || 'patient@clinicflow.sa';

  const addressCity = fhir.address?.[0]?.city || 'Riyadh';
  const cityMap: Record<string, 'Riyadh' | 'Jeddah' | 'Dammam' | 'Khobar' | 'Mecca'> = {
    riyadh: 'Riyadh',
    jeddah: 'Jeddah',
    dammam: 'Dammam',
    khobar: 'Khobar',
    mecca: 'Mecca'
  };
  const city = cityMap[addressCity.toLowerCase()] || 'Riyadh';

  // Extract extensions
  let totalPayments = 0;
  let visitsCount = 0;
  let favoriteServices: string[] = [];

  if (Array.isArray(fhir.extension)) {
    const paymentsExt = fhir.extension.find((e: any) => e.url?.includes('patient-total-payments'));
    const visitsExt = fhir.extension.find((e: any) => e.url?.includes('patient-visits-count'));
    const favsExt = fhir.extension.find((e: any) => e.url?.includes('patient-favorite-services'));

    if (paymentsExt) totalPayments = Number(paymentsExt.valueDecimal || 0);
    if (visitsExt) visitsCount = Number(visitsExt.valueDecimal || 0);
    if (favsExt && favsExt.valueString) {
      favoriteServices = favsExt.valueString.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
  }

  return {
    demographics: {
      name,
      age,
      gender,
      whatsapp,
      email,
      city,
      notes: fhir.notes || `Imported via FHIR Standard Resource at ${new Date().toLocaleDateString()}`
    },
    totalPayments,
    visitsCount,
    favoriteServices,
    visits: [],
    interactions: []
  };
}

/**
 * Maps a ClinicFlow Appointment object to an HL7 FHIR R4 Appointment.
 */
export function convertToFHIRAppointment(appt: Appointment, patientName: string): FHIRAppointment {
  // Map internal status to FHIR status
  let status: FHIRAppointment['status'] = 'booked';
  if (appt.status === 'Cancelled') status = 'cancelled';
  if (appt.status === 'Completed') status = 'fulfilled';
  if (appt.status === 'Pending AI Auto-Confirm') status = 'pending';

  // Construct standard start and end times (defaulting to 30 min duration)
  const startTime = `${appt.date}T${appt.time}:00+03:00`;
  const [hour, min] = appt.time.split(':').map(Number);
  const endMin = (min + 30) % 60;
  const endHour = hour + Math.floor((min + 30) / 60);
  const endTimeStr = `${appt.date}T${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}:00+03:00`;

  return {
    resourceType: 'Appointment',
    id: appt.id,
    status,
    description: appt.assignedRoom || 'Consultation Clinic Room',
    start: startTime,
    end: endTimeStr,
    serviceType: [
      {
        text: appt.service,
        coding: [
          {
            system: 'http://snomed.info/sct',
            display: appt.service
          }
        ]
      }
    ],
    participant: [
      {
        actor: {
          reference: `Patient/${appt.patientId}`,
          display: patientName
        },
        status: 'accepted'
      },
      {
        actor: {
          reference: `Practitioner/${appt.practitioner.replace(/\s+/g, '_').toLowerCase()}`,
          display: appt.practitioner
        },
        status: 'accepted'
      }
    ]
  };
}

/**
 * Maps a ClinicFlow VisitHistory object to an HL7 FHIR R4 Encounter.
 */
export function convertToFHIREncounter(visit: VisitHistory, patientId: string, patientName: string): FHIREncounter {
  return {
    resourceType: 'Encounter',
    id: visit.id,
    status: 'finished',
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory'
    },
    subject: {
      reference: `Patient/${patientId}`,
      display: patientName
    },
    participant: [
      {
        individual: {
          reference: `Practitioner/${visit.practitioner.replace(/\s+/g, '_').toLowerCase()}`,
          display: visit.practitioner
        }
      }
    ],
    period: {
      start: `${visit.date}T09:00:00+03:00` // Default opening time
    },
    reasonCode: [
      {
        text: visit.notes || visit.service
      }
    ]
  };
}
