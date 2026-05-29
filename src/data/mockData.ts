/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PatientCRM, ScheduledPost, MarketingTrigger, ClinicWaitlistLead, Appointment, ClinicConfig } from '../types';

export const mockClinics: ClinicConfig[] = [
  { id: 'riyadh_dental', name: 'Riyadh Elite Dental (HQ)', city: 'Riyadh', logo: '🦷' },
  { id: 'jeddah_derma', name: 'DermaGlow Medical Jeddah', city: 'Jeddah', logo: '✨' },
  { id: 'dammam_family', name: 'Coral Family Dammam', city: 'Dammam', logo: '🩺' }
];

// ==========================================
// 1. RIYADH ELITE DENTAL & ORTHO DATASETS
// ==========================================

export const initialPatients: PatientCRM[] = [
  {
    id: 'p1',
    demographics: {
      name: 'Yasmine Al-Saud',
      age: 28,
      gender: 'Female',
      whatsapp: '+966 50 123 4567',
      email: 'yasmine.saud@gmail.sa',
      city: 'Riyadh',
      notes: 'Prefers female practitioner for all cosmetic procedures. Extremely interested in Hollywood Smile veneers.'
    },
    visitsCount: 4,
    totalPayments: 18500,
    favoriteServices: ['Hollywood Smile', 'Veneers Repair', 'Teeth Whitening'],
    visits: [
      { id: 'v1_1', date: '2026-02-15', service: 'Cosmetic Consultation', practitioner: 'Dr. Sarah Al-Ahmad', cost: 500, notes: 'Detailed diagnostic, discussed veneers and whitening packages.' },
      { id: 'v1_2', date: '2026-03-01', service: 'Teeth Whitening', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1200, notes: 'Laser whitening session. Great immediate results.' },
      { id: 'v1_3', date: '2026-04-10', service: 'Hollywood Smile (Veneers)', practitioner: 'Dr. Sarah Al-Ahmad', cost: 16000, notes: 'Completed placement of premium 8-unit upper Arch E-max veneers.' },
      { id: 'v1_4', date: '2026-05-18', service: 'Post-Op Follow-up', practitioner: 'Dr. Sarah Al-Ahmad', cost: 800, notes: 'Bite alignment and luster check. Patient is highly satisfied.' }
    ],
    interactions: [
      { id: 'int1_1', type: 'incoming', channel: 'Instagram', date: '2026-02-10 14:30', description: 'Inquired about veneering packages and interest-free installment options after seeing Instagram Ad.' },
      { id: 'int1_2', type: 'incoming', channel: 'WhatsApp', date: '2026-02-14 09:12', description: 'WhatsApp inquiry: "Hello, I want to book my cosmetic consultation with Dr. Sarah Al-Ahmad tomorrow evening. Is she available?"' },
      { id: 'int1_3', type: 'incoming', channel: 'WhatsApp', date: '2026-03-12 18:45', description: 'Inquired via WhatsApp asking if there is any pain or specific diet restrictions after Laser Whitening.' },
      { id: 'int1_4', type: 'outgoing', channel: 'WhatsApp', date: '2026-02-14 09:15', description: 'Automated AI response: Provided dental package brochure and auto-booked consultation slot.' },
      { id: 'int1_5', type: 'outgoing', channel: 'SMS', date: '2026-03-20 10:00', description: 'Campaign SMS: "Yasmine, keep your pearly smile perfect! Get 20% off your next hygiene visit this month."', campaignName: 'Spring Wellness Cross-Promo' },
      { id: 'int1_6', type: 'outgoing', channel: 'WhatsApp', date: '2025-05-19 11:00', description: 'Follow-up WhatsApp: "Dear Yasmine, how is your Hollywood Smile feeling today? Remember to brush with a soft bristle brush. Dr. Sarah."', campaignName: 'Hollywood Care Sequence' }
    ]
  },
  {
    id: 'p2',
    demographics: {
      name: 'Fahad bin Abdullah',
      age: 39,
      gender: 'Male',
      whatsapp: '+966 54 876 5432',
      email: 'fahad.abd@outlook.com',
      city: 'Riyadh',
      notes: 'Busy executive. Requires weekend-only bookings or early mornings. High aesthetic standards.'
    },
    visitsCount: 5,
    totalPayments: 9400,
    favoriteServices: ['Dental Implants', 'Composite Fillings', 'Teeth Scaling'],
    visits: [
      { id: 'v2_1', date: '2026-01-10', service: 'Emergency Restoration', practitioner: 'Dr. Tariq Al-Hazmi', cost: 1200, notes: 'Restored fractured molar using premium direct micro-hybrid composite.' },
      { id: 'v2_2', date: '2026-02-04', service: 'Teeth Scaling & Polishing', practitioner: 'Dr. Tariq Al-Hazmi', cost: 500, notes: 'Calculus removal + ultrasonic scale. Tobacco stains heavily removed.' },
      { id: 'v2_3', date: '2026-03-01', service: 'Implants Stage 1', practitioner: 'Dr. Tariq Al-Hazmi', cost: 3500, notes: 'Incision and surgical insertion of single implant body on tooth 46.' },
      { id: 'v2_4', date: '2026-04-15', service: 'Implants Stage 2', practitioner: 'Dr. Tariq Al-Hazmi', cost: 2000, notes: 'Placed healing abutments to reshape gingival tissue.' },
      { id: 'v2_5', date: '2026-05-20', service: 'Implants Crown Placement', practitioner: 'Dr. Tariq Al-Hazmi', cost: 2200, notes: 'Fitted premium zirconia crown. Verified perfect occlusion.' }
    ],
    interactions: [
      { id: 'int2_1', type: 'incoming', channel: 'Facebook', date: '2026-01-09 22:30', description: 'Left comment on implants post asking: "Do you offer full-mouth implants and what materials do you use? Please DM."' },
      { id: 'int2_2', type: 'incoming', channel: 'WhatsApp', date: '2026-01-10 08:00', description: 'Contacted clinic via WhatsApp: "I have a sudden sharp toothache on my back left side. Can I see someone today?"' },
      { id: 'int2_3', type: 'incoming', channel: 'WhatsApp', date: '2026-02-28 17:00', description: 'WhatsApp call follow-up confirming he has taken his prescribed antibiotic pre-surgery.' },
      { id: 'int2_4', type: 'outgoing', channel: 'SMS', date: '2026-01-09 22:45', description: 'Automated FB Messenger Greeting sending Riyadh appointment booking link.' },
      { id: 'int2_5', type: 'outgoing', channel: 'WhatsApp', date: '2026-01-10 08:05', description: 'Direct WhatsApp Outreach: "Assalam Alaykum Brother Fahad, we have an emergency slot available with Dr. Tariq at 10:30 AM today. Please press 1 to book." Booking completed.' },
      { id: 'int2_6', type: 'outgoing', channel: 'WhatsApp', date: '2026-03-15 15:40', description: 'Campaign WhatsApp: "Dr. Tariq was glad to assist you. Here is a 10% coupon for your next hygiene visit."', campaignName: 'Hygiene Retargeting Segment' }
    ]
  },
  {
    id: 'p4',
    demographics: {
      name: 'Sultan Al-Harbi',
      age: 21,
      gender: 'Male',
      whatsapp: '+966 53 111 2222',
      email: 'sultan.harb@gmail.com',
      city: 'Riyadh',
      notes: 'Orthodontics patient. Commutes from Qassim once a month. Must arrange appointment reminders 3 days ahead.'
    },
    visitsCount: 6,
    totalPayments: 12500,
    favoriteServices: ['Metal Braces', 'Deep Cleaning'],
    visits: [
      { id: 'v4_1', date: '2026-01-05', service: 'Ortho Diagnosis & X-Rays', practitioner: 'Dr. Emad Al-Saeed', cost: 500 },
      { id: 'v4_2', date: '2026-01-20', service: 'Braces Placement (Metal)', practitioner: 'Dr. Emad Al-Saeed', cost: 6000 },
      { id: 'v4_3', date: '2026-02-22', service: 'Braces Force Adjustment', practitioner: 'Dr. Emad Al-Saeed', cost: 1500 },
      { id: 'v4_4', date: '2026-03-25', service: 'Adjustment & Wire Change', practitioner: 'Dr. Emad Al-Saeed', cost: 1500 },
      { id: 'v4_5', date: '2026-04-29', service: 'Scaling & Plaque Check', practitioner: 'Dr. Sarah Al-Ahmad', cost: 1500 },
      { id: 'v4_6', date: '2026-05-24', service: 'Wire Tightening & Elastics', practitioner: 'Dr. Emad Al-Saeed', cost: 1500 }
    ],
    interactions: [
      { id: 'int4_1', type: 'incoming', channel: 'WhatsApp', date: '2026-01-18 13:10', description: 'WhatsApp inquiry: "Can I choose the color of my braces bracket elastics? Do you have neon blue?"' },
      { id: 'int4_2', type: 'incoming', channel: 'Phone', date: '2026-04-20 10:45', description: 'Called because wire is poking into his cheek tissue. Requested immediate adjustment.' },
      { id: 'int4_3', type: 'outgoing', channel: 'WhatsApp', date: '2026-01-18 13:12', description: 'AI Agent Answer: Confirmed elastics color options and sent braces care checklist.' },
      { id: 'int4_4', type: 'outgoing', channel: 'WhatsApp', date: '2026-04-20 10:50', description: 'Emergency slot booked manually. SMS wire containment guide sent.' }
    ]
  }
];

export const initialScheduledPosts: ScheduledPost[] = [
  {
    id: 'post1',
    title: 'Veneers Eid Al-Adha Radiance',
    captionAr: 'ابتسامة العيد تبدأ الآن! ✨ احصل على لمعان هوليود وسحر خاص مع باقات الفينيرز الحصرية من عيادات كلينك فلو بخصم يصل إلى ٢٠٪ لفترة محدودة. تواصل مع عيادتنا لحجز استشارتك المجانية اليوم.',
    captionEn: 'Eid smile starts now! ✨ Get the radiant Hollywood Smile shine with our signature custom veneers package at 20% off for a limited time. Direct Message or WhatsApp to get a complimentary scan.',
    platform: 'Instagram',
    scheduledDate: '2026-06-12 18:00',
    status: 'Scheduled',
    imageCategory: 'dental'
  },
  {
    id: 'post3',
    title: 'PDPL Data Trust Guarantee',
    captionAr: 'أمان بياناتك الصحية أولويتنا 🇸🇦 باقاتنا وتطبيقاتنا متوافقة بالكامل مع نظام حماية البيانات الشخصية الجديد (PDPL). لأن خصوصيتك واطمئنانك هما أساس رعايتنا.',
    captionEn: 'Your medical records are highly secure! 🇸🇦 Our Clinic OS complies 100% with the new Saudi Personal Data Protection Law (PDPL). Privacy and clinical safety, built in.',
    platform: 'Facebook',
    scheduledDate: '2026-06-01 12:00',
    status: 'Scheduled',
    imageCategory: 'clinic'
  },
  {
    id: 'post4',
    title: 'Weekend Whitening Flash Campaign',
    captionAr: 'هل فكرت في تفتيح أسنانك قبل مناسبة نهاية الأسبوع؟ ⏳ تبييض الأسنان بالليزر في جلسة واحدة مدتها ٤٥ دقيقة فقط بأحدث التقنيات السويسرية الآمنة لأسنان خالية من الحساسية.',
    captionEn: 'Brighten your smile for the weekend! ⏳ Safe laser whitening at 45-min clinic treatment using cutting-edge Swiss technology. Instant shade improvements with zero sensitivity.',
    platform: 'Snapchat',
    scheduledDate: '2026-05-31 16:30',
    status: 'Scheduled',
    imageCategory: 'dental'
  }
];

export const initialMarketingTriggers: MarketingTrigger[] = [
  {
    id: 'trig1',
    name: 'Post-Visit Hygiene Care Instruction',
    description: 'Triggered 4 hours after dental treatments to send localized hygiene checklists and build customer satisfaction.',
    eventName: 'post_visit',
    channel: 'WhatsApp',
    templateTextAr: 'مرحباً [PATIENT_NAME]، شكراً لثقتك بعيادات كلينك فلو! نتمنى أن تكون جلسة العلاج مريحة. للمحافظة على أفضل النتائج، ننصحك بتجنب المشروبات الساخنة للأربع ساعات القادمة. للاستفسار راسلنا مباشرة.',
    templateTextEn: 'Hello [PATIENT_NAME], thank you for visiting ClinicFlow today! We hope your treatment was comfortable. To secure the best results, please avoid hot/colored drinks for 4 hours. Tap here for detailed checklist.',
    isActive: true,
    delayHours: 4
  },
  {
    id: 'trig2',
    name: 'Dormant Client Re-engagement Campaign',
    description: 'Triggered automatically when a patient has not visited or messaged the clinic for over 30 days.',
    eventName: 'dormant_30d',
    channel: 'SMS',
    templateTextAr: 'نفتقد ابتسامتك يا [PATIENT_NAME]! 💙 مر أكثر من شهر على زيارتك الأخيرة. كعضو عزيز، يسعدنا تقديم خصم خاص بقيمة ١٥٠ ريال على جلستك القادمة للعناية باللثة والأسنان. احجز بضغطة واحدة.',
    templateTextEn: 'We miss your smile, [PATIENT_NAME]! 💙 It’s been over a month since your last dental checkout. As a valued VIP, take an exclusive SAR 150 voucher for your next hygiene routine. Book now.',
    isActive: true,
    delayHours: 720
  },
  {
    id: 'trig4',
    name: 'Ad Lead No-Booking Follow-up',
    description: 'Triggered 2 hours after a lead enters via Meta/Google ads but leaves before concluding the calendar booking.',
    eventName: 'lead_no_booking',
    channel: 'WhatsApp',
    templateTextAr: 'أهلاً بك في كلينك فلو، [PATIENT_NAME]! 🇸🇦 لاحظت مساعدة الذكاء الاصطناعي أنك كنت تبحث عن حجز موعد فينيرز ولم تكمل حجز التوقيت. هل ترغب بأن أرشح لك أنسب الأوقات المتبقية مع الدكتورة سارة؟',
    templateTextEn: 'Hi [PATIENT_NAME], welcome to ClinicFlow! 🇸🇦 Our AI assistant noticed you inquired about our veneers packages but didn’t finalize a calendar slot. Would you like me to suggest available slots today?',
    isActive: false,
    delayHours: 2
  }
];

export const initialWaitlistLeads: ClinicWaitlistLead[] = [
  {
    id: 'lead1',
    clinicName: 'Riyadh Dental Center, Sulaimaniyah branch',
    contactName: 'Dr. Abdulmohsen Al-Shehri',
    whatsapp: '+966 50 555 4567',
    city: 'Riyadh',
    practitionersCount: 12,
    adChannels: ['Meta Ads', 'Google Search', 'Snapchat campaigns'],
    submittedAt: '2026-05-25 10:30',
    status: 'Demo Scheduled',
    acquisitionType: 'Marketing'
  },
  {
    id: 'lead2',
    clinicName: 'Riyadh Laser & Derma Spa',
    contactName: 'Nouf bint Mansour (Clinic Director)',
    whatsapp: '+966 54 333 8877',
    city: 'Riyadh',
    practitionersCount: 6,
    adChannels: ['TikTok Ads', 'Instagram Influencers'],
    submittedAt: '2026-05-27 15:45',
    status: 'New',
    acquisitionType: 'Marketing'
  }
];

export const initialAppointments: Appointment[] = [
  {
    id: 'app1',
    patientId: 'p1',
    patientName: 'Yasmine Al-Saud',
    patientWhatsapp: '+966 50 123 4567',
    service: 'Hollywood Smile Adjustment',
    practitioner: 'Dr. Sarah Al-Ahmad',
    date: '2026-05-29',
    time: '18:00',
    status: 'Pending AI Auto-Confirm',
    assignedRoom: 'Room 102 (Aesthetic Wing)'
  },
  {
    id: 'app3',
    patientId: 'p4',
    patientName: 'Sultan Al-Harbi',
    patientWhatsapp: '+966 53 111 2222',
    service: 'Metal Braces Force Adjustment',
    practitioner: 'Dr. Emad Al-Saeed',
    date: '2026-06-02',
    time: '10:00',
    status: 'Confirmed',
    assignedRoom: 'Ortho Station A'
  }
];

// ==========================================
// 2. JEDDAH DERMA CLINIC DATASETS
// ==========================================

const jeddahDermaPatients: PatientCRM[] = [
  {
    id: 'p3',
    demographics: {
      name: 'Reem Al-Mansoori',
      age: 33,
      gender: 'Female',
      whatsapp: '+966 56 456 7890',
      email: 'reem.mansoor@yahoo.com',
      city: 'Jeddah',
      notes: 'Highly loyal patient. Frequently participates in seasonal marketing campaigns. Active skincare clinic follower.'
    },
    visitsCount: 3,
    totalPayments: 4200,
    favoriteServices: ['HydraFacial', 'Laser Hair Removal', 'Botox Lift'],
    visits: [
      { id: 'v3_1', date: '2026-03-12', service: 'HydraFacial Deluxe', practitioner: 'Dr. Layan bint Salem', cost: 1000, notes: 'Multi-step skin peeling + deep hydration treatment.' },
      { id: 'v3_2', date: '2026-04-05', service: 'Laser Hair Removal', practitioner: 'Dr. Layan bint Salem', cost: 1200, notes: 'Full face + arms laser clearance session. Candela GentlePRO.' },
      { id: 'v3_3', date: '2026-05-15', service: 'Botox Anti-Wrinkle Injection', practitioner: 'Dr. Layan bint Salem', cost: 2000, notes: 'Injected 30 units of Allergan Botox targets crow’s feet.' }
    ],
    interactions: [
      { id: 'int3_1', type: 'incoming', channel: 'WhatsApp', date: '2026-03-10 11:15', description: 'Inquired via WhatsApp about Mother’s Day package including HydraFacial and Laser.' },
      { id: 'int3_2', type: 'incoming', channel: 'WhatsApp', date: '2026-05-10 14:00', description: 'Sent WhatsApp text asking about post-treatment guidelines.' },
      { id: 'int3_3', type: 'outgoing', channel: 'WhatsApp', date: '2026-03-10 11:20', description: 'AI Receptionist Response: Shared clinical calendar and booked Mother’s Day Package.' },
      { id: 'int3_4', type: 'outgoing', channel: 'SMS', date: '2026-05-11 09:30', description: 'Automated Post-Botox Prep Guidelines: "Dear Reem, keep upright for 4 hours post-Botox, avoid strenuous exercises."', campaignName: 'Automatic Post-Care Botox' }
    ]
  },
  {
    id: 'p5',
    demographics: {
      name: 'Layan Al-Otaibi',
      age: 42,
      gender: 'Female',
      whatsapp: '+966 59 333 4444',
      email: 'layan.otaibi@unicef.sa',
      city: 'Jeddah',
      notes: 'Active VIP member. Prefers high privacy. Family contacts also registered.'
    },
    visitsCount: 2,
    totalPayments: 7200,
    favoriteServices: ['Anti-Aging PRP', 'HydraFacial Deluxe'],
    visits: [
      { id: 'v5_1', date: '2026-04-02', service: 'Platelet-Rich Plasma Treatment', practitioner: 'Dr. Layan bint Salem', cost: 3200, notes: 'Face micro-needling with localized PRP enrichment.' },
      { id: 'v5_2', date: '2026-05-10', service: 'Anti-Aging PRP Session 2', practitioner: 'Dr. Layan bint Salem', cost: 4000, notes: 'Follow-up derm PRP cycle. Great collagen response.' }
    ],
    interactions: [
      { id: 'int5_1', type: 'incoming', channel: 'Instagram', date: '2026-03-25 10:15', description: 'Asked via Instagram DM: "Do you have Platelet Rich Plasma therapy in your Jeddah clinic?"' },
      { id: 'int5_2', type: 'incoming', channel: 'WhatsApp', date: '2026-04-01 11:25', description: 'WhatsApp confirmation of appointment time.' },
      { id: 'int5_3', type: 'outgoing', channel: 'SMS', date: '2026-03-25 10:20', description: 'Sent info kit path including Eastern Branch doctors catalog.' },
      { id: 'int5_4', type: 'outgoing', channel: 'WhatsApp', date: '2026-05-08 09:00', description: 'Automated notification: Reminder trigger for your PRP session on May 10.', campaignName: 'Derm Treatment Sequence' }
    ]
  },
  {
    id: 'p6_jeddah',
    demographics: {
      name: 'Amal Al-Jahdali',
      age: 29,
      gender: 'Female',
      whatsapp: '+966 52 999 1122',
      email: 'amal.jahdali@gmail.com',
      city: 'Jeddah',
      notes: 'Interested in laser carbon peel and cosmetic fillers.'
    },
    visitsCount: 3,
    totalPayments: 6800,
    favoriteServices: ['Laser Carbon Peel', 'Botox Lift', 'HydraFacial Deluxe'],
    visits: [
      { id: 'v6_1', date: '2026-02-18', service: 'Skincare Consultation', practitioner: 'Dr. Noura Al-Sudairy', cost: 300 },
      { id: 'v6_2', date: '2026-03-05', service: 'Laser Carbon Peel', practitioner: 'Dr. Noura Al-Sudairy', cost: 1500 },
      { id: 'v6_3', date: '2026-04-12', service: 'Botox Anti-Wrinkle Injection', practitioner: 'Dr. Noura Al-Sudairy', cost: 5000 }
    ],
    interactions: [
      { id: 'int6_1', type: 'incoming', channel: 'WhatsApp', date: '2026-02-15 10:15', description: 'Inquired about Carbon Peel packages.' },
      { id: 'int6_2', type: 'outgoing', channel: 'WhatsApp', date: '2026-02-15 10:20', description: 'AI Agent booked skincare consultation.' }
    ]
  }
];

const jeddahDermaPosts: ScheduledPost[] = [
  {
    id: 'post2',
    title: 'HydraFacial Jeddah Heat Survival',
    captionAr: 'احمي بشرتك من حرارة الصيف في جدة! ❄️ علاج التنعيم المائي هايدرافيشال Deluxe يزيل الشوائب، يقشر بعمق ويرطب البشرة بأقوى السيرومات المغذية. احجز جلستك الآن بثمن خاص.',
    captionEn: "Beat the summer heat in Jeddah! ❄️ Deluxe HydraFacial cleanses, exfoliates deeply, and nourishes your skin with rich protective serums. Book your rejuvenation slot today.",
    platform: 'WhatsApp Status',
    scheduledDate: '2026-06-05 09:00',
    status: 'Draft',
    imageCategory: 'derma'
  },
  {
    id: 'post_jeddah_2',
    title: 'Summer Glow Botox Campaign',
    captionAr: 'تألقي ببشرة مشدودة ونضرة هذا الصيف! ✨ عروض البوتكس الحصرية في عيادة ديرما جلو جدة متوفرة الآن للاستفادة منها طوال الشهر. احجزي استشارتك مع طبيباتنا المؤهلات اليوم.',
    captionEn: 'Reveal your skin radiance this summer! ✨ Exclusive Botox rates at DermaGlow Jeddah are here. Book your consultation with our licensed specialist dermatologists today.',
    platform: 'Instagram',
    scheduledDate: '2026-06-10 17:00',
    status: 'Scheduled',
    imageCategory: 'derma'
  },
  {
    id: 'post3_jeddah',
    title: 'PDPL Data Trust Guarantee',
    captionAr: 'أمان بياناتك الصحية أولويتنا 🇸🇦 باقاتنا وتطبيقاتنا متوافقة بالكامل مع نظام حماية البيانات الشخصية الجديد (PDPL). لأن خصوصيتك واطمئنانك هما أساس رعايتنا.',
    captionEn: 'Your medical records are highly secure! 🇸🇦 Our Clinic OS complies 100% with the new Saudi Personal Data Protection Law (PDPL). Privacy and clinical safety, built in.',
    platform: 'Facebook',
    scheduledDate: '2026-06-01 12:00',
    status: 'Scheduled',
    imageCategory: 'clinic'
  }
];

const jeddahDermaTriggers: MarketingTrigger[] = [
  {
    id: 'trig3',
    name: 'HydraFacial 3-Visits Loyalty Reward',
    description: 'Fires automatically when a patient logs their 3rd cosmetic treatment, awarding a special complimentary session.',
    eventName: 'loyalty_3visits',
    channel: 'WhatsApp',
    templateTextAr: 'تهانينا [PATIENT_NAME]! 🎉 أكملت ٣ زيارات رائعة معنا. تقديراً لولائك، عيادتنا تمنحك جلسة ديتوكس للبشرة مجانية بالكامل لتدلل نفسك. راسلنا عبر هذا الرقم لتفعيل مكافأتك.',
    templateTextEn: 'Congratulations [PATIENT_NAME]! 🎉 You have completed 3 glowing skincare procedures. To celebrate your loyalty, clinical care grants you a complimentary Skin Detox booster. Reply to activate your gift.',
    isActive: true,
    delayHours: 1
  },
  {
    id: 'trig2_jeddah',
    name: 'Dormant Client Re-engagement Campaign',
    description: 'Triggered automatically when a patient has not visited or messaged the clinic for over 30 days.',
    eventName: 'dormant_30d',
    channel: 'SMS',
    templateTextAr: 'نفتقد نضارتك يا [PATIENT_NAME]! 💙 مر أكثر من شهر على زيارتك الأخيرة لعيادة ديرما جلو جدة. كعضو عزيز، يسعدنا تقديم خصم بقيمة ١٥٠ ريال على جلستك القادمة للعناية بالبشرة. احجز بضغطة واحدة.',
    templateTextEn: 'We miss your skin glow, [PATIENT_NAME]! 💙 It’s been over a month since your last skincare check at DermaGlow Jeddah. As a valued VIP, enjoy SAR 150 off your next session. Book now.',
    isActive: true,
    delayHours: 720
  },
  {
    id: 'trig_jeddah_1',
    name: 'Post-Visit Laser Care Instruction',
    description: 'Triggered 2 hours after laser hair removal to send precautions (avoid sun, hot showers).',
    eventName: 'post_visit',
    channel: 'WhatsApp',
    templateTextAr: 'مرحباً [PATIENT_NAME]، شكراً لزيارة ديرما جلو جدة اليوم! للمحافظة على سلامة بشرتك بعد جلسة الليزر، يرجى تجنب التعرض المباشر لأشعة الشمس أو الاستحمام بالماء الساخن لمدة ٢٤ ساعة. دمتم بصحة.',
    templateTextEn: 'Hello [PATIENT_NAME], thank you for choosing DermaGlow Jeddah today! To protect your skin after laser clearance, please avoid direct sun exposure and hot showers for 24 hours. Tap for details.',
    isActive: true,
    delayHours: 2
  }
];

const jeddahDermaLeads: ClinicWaitlistLead[] = [
  {
    id: 'lead3',
    clinicName: 'Balsam Medical Clinic',
    contactName: 'Dr. Tariq Jamil',
    whatsapp: '+966 56 122 8833',
    city: 'Jeddah',
    practitionersCount: 18,
    adChannels: ['Google Search', 'Meta Ads'],
    submittedAt: '2026-05-28 08:20',
    status: 'Contacted',
    acquisitionType: 'Marketing'
  }
];

const jeddahDermaAppointments: Appointment[] = [
  {
    id: 'app2',
    patientId: 'p3',
    patientName: 'Reem Al-Mansoori',
    patientWhatsapp: '+966 56 456 7890',
    service: 'Skincare HydraFacial Booster',
    practitioner: 'Dr. Layan bint Salem',
    date: '2026-05-30',
    time: '14:30',
    status: 'Confirmed',
    assignedRoom: 'PRP Deluxe Suite'
  },
  {
    id: 'app_jeddah_1',
    patientId: 'p6_jeddah',
    patientName: 'Amal Al-Jahdali',
    patientWhatsapp: '+966 52 999 1122',
    service: 'Laser Carbon Peel Consultation',
    practitioner: 'Dr. Noura Al-Sudairy',
    date: '2026-05-31',
    time: '11:00',
    status: 'Pending AI Auto-Confirm',
    assignedRoom: 'Carbon Treatment Suite'
  }
];

// ==========================================
// 3. DAMMAM FAMILY CLINIC DATASETS
// ==========================================

const dammamFamilyPatients: PatientCRM[] = [
  {
    id: 'p7_dammam',
    demographics: {
      name: 'Tariq Mansour',
      age: 45,
      gender: 'Male',
      whatsapp: '+966 50 777 8899',
      email: 'tariq.mansour@dammamtech.sa',
      city: 'Dammam',
      notes: 'Regular checkup patient. Requires blood report telemetry integration.'
    },
    visitsCount: 2,
    totalPayments: 1200,
    favoriteServices: ['Routine Health Checkup', 'Blood Analysis'],
    visits: [
      { id: 'v7_1', date: '2026-03-20', service: 'Annual Health Check', practitioner: 'Dr. Khalid Al-Faisal', cost: 600 },
      { id: 'v7_2', date: '2026-05-10', service: 'Lab Consultation', practitioner: 'Dr. Khalid Al-Faisal', cost: 600 }
    ],
    interactions: [
      { id: 'int7_1', type: 'incoming', channel: 'WhatsApp', date: '2026-03-15 08:30', description: 'Inquired about executive blood panel packages.' },
      { id: 'int7_2', type: 'outgoing', channel: 'WhatsApp', date: '2026-03-15 08:35', description: 'AI Agent sent lab options and booked slot.' }
    ]
  },
  {
    id: 'p8_dammam',
    demographics: {
      name: 'Sarah Al-Ghamdi',
      age: 32,
      gender: 'Female',
      whatsapp: '+966 54 222 3333',
      email: 'sarah.gh@gmail.com',
      city: 'Dammam',
      notes: 'Needs pediatric vaccine reminders for children.'
    },
    visitsCount: 1,
    totalPayments: 450,
    favoriteServices: ['Pediatric Wellness', 'Flu Vaccine'],
    visits: [
      { id: 'v8_1', date: '2026-05-01', service: 'Child Wellness Consultation', practitioner: 'Dr. Fatimah Al-Jamil', cost: 450 }
    ],
    interactions: [
      { id: 'int8_1', type: 'incoming', channel: 'Phone', date: '2026-04-28 09:00', description: 'Called asking about vaccine availability.' },
      { id: 'int8_2', type: 'outgoing', channel: 'SMS', date: '2026-04-28 09:10', description: 'SMS: Confirmed booking for pediatric consult.' }
    ]
  }
];

const dammamFamilyPosts: ScheduledPost[] = [
  {
    id: 'post_dammam_1',
    title: 'Dammam Family Healthy Summer',
    captionAr: 'صحة عائلتك هي الأهم! 👨‍👩‍👧‍👦 احجز فحص المؤشرات الحيوية الشامل لأفراد الأسرة في عيادتنا بالدمام للتأكد من سلامة الجميع والوقاية من أمراض الصيف الشائعة. نعتني بكم بكل فخر.',
    captionEn: 'Your family health comes first! 👨‍👩‍👧‍👦 Schedule comprehensive wellness vitals checkups for your family members at Coral Family Wellness Dammam today. Handled with certified clinical precision.',
    platform: 'Instagram',
    scheduledDate: '2026-06-08 10:00',
    status: 'Scheduled',
    imageCategory: 'wellness'
  },
  {
    id: 'post3_dammam',
    title: 'PDPL Data Trust Guarantee',
    captionAr: 'أمان بياناتك الصحية أولويتنا 🇸🇦 باقاتنا وتطبيقاتنا متوافقة بالكامل مع نظام حماية البيانات الشخصية الجديد (PDPL). لأن خصوصيتك واطمئنانك هما أساس رعايتنا.',
    captionEn: 'Your medical records are highly secure! 🇸🇦 Our Clinic OS complies 100% with the new Saudi Personal Data Protection Law (PDPL). Privacy and clinical safety, built in.',
    platform: 'Facebook',
    scheduledDate: '2026-06-01 12:00',
    status: 'Scheduled',
    imageCategory: 'clinic'
  }
];

const dammamFamilyTriggers: MarketingTrigger[] = [
  {
    id: 'trig_dammam_1',
    name: 'Annual Wellness Reminder',
    description: 'Triggered automatically 12 months after a patient’s last routine medical checkup.',
    eventName: 'annual_checkup',
    channel: 'SMS',
    templateTextAr: 'عزيزي [PATIENT_NAME]، نأمل أن تكون بأفضل حال. لقد حان موعد فحصك السنوي العام في عيادة كورال الدمام. احرص على متابعة مؤشراتك الحيوية بشكل دوري. اضغط لحجز موعدك.',
    templateTextEn: 'Dear [PATIENT_NAME], we hope you are in good health. It is time for your annual routine vitals panel checkup at Coral Wellness Dammam. Press the link to book your slot.',
    isActive: true,
    delayHours: 8760
  },
  {
    id: 'trig_dammam_2',
    name: 'Family Flu Season Campaign',
    description: 'Triggered in winter or summer changes to invite families for immunization shots.',
    eventName: 'seasonal_flu',
    channel: 'WhatsApp',
    templateTextAr: 'مرحباً [PATIENT_NAME]، احمِ عائلتك اليوم! 🛡️ نوفر الآن في عيادة كورال الدمام لقاح الأنفلونزا الموسمي المعتمد لكافة الأعمار. راسلنا لتثبيت موعد سريع ومريح لعائلتك.',
    templateTextEn: 'Hi [PATIENT_NAME], protect your family! 🛡️ Approved seasonal flu immunizations are now available at Coral Family Dammam for all ages. Text us to coordinate booking.',
    isActive: true,
    delayHours: 12
  }
];

const dammamFamilyLeads: ClinicWaitlistLead[] = [
  {
    id: 'lead_dammam_1',
    clinicName: 'Balsam Medical Clinic (Dammam Branch)',
    contactName: 'Dr. Tariq Jamil',
    whatsapp: '+966 56 122 8833',
    city: 'Dammam',
    practitionersCount: 8,
    adChannels: ['Meta Ads', 'Google Search'],
    submittedAt: '2026-05-28 08:20',
    status: 'Contacted',
    acquisitionType: 'Marketing'
  }
];

const dammamFamilyAppointments: Appointment[] = [
  {
    id: 'app_dammam_1',
    patientId: 'p7_dammam',
    patientName: 'Tariq Mansour',
    patientWhatsapp: '+966 50 777 8899',
    service: 'Routine Blood Report Consultation',
    practitioner: 'Dr. Khalid Al-Faisal',
    date: '2026-06-01',
    time: '09:30',
    status: 'Confirmed',
    assignedRoom: 'Consultation Room 3'
  },
  {
    id: 'app_dammam_2',
    patientId: 'p8_dammam',
    patientName: 'Sarah Al-Ghamdi',
    patientWhatsapp: '+966 54 222 3333',
    service: 'Pediatric Vaccine Consultation',
    practitioner: 'Dr. Fatimah Al-Jamil',
    date: '2026-06-05',
    time: '15:00',
    status: 'Pending AI Auto-Confirm',
    assignedRoom: 'Pediatric Care Station'
  }
];

// ==========================================
// DYNAMIC CLINIC DATA GETTERS
// ==========================================

export function getInitialPatientsForClinic(clinicId: string): PatientCRM[] {
  switch (clinicId) {
    case 'jeddah_derma':
      return jeddahDermaPatients;
    case 'dammam_family':
      return dammamFamilyPatients;
    case 'riyadh_dental':
    default:
      return initialPatients;
  }
}

export function getInitialPostsForClinic(clinicId: string): ScheduledPost[] {
  switch (clinicId) {
    case 'jeddah_derma':
      return jeddahDermaPosts;
    case 'dammam_family':
      return dammamFamilyPosts;
    case 'riyadh_dental':
    default:
      return initialScheduledPosts;
  }
}

export function getInitialTriggersForClinic(clinicId: string): MarketingTrigger[] {
  switch (clinicId) {
    case 'jeddah_derma':
      return jeddahDermaTriggers;
    case 'dammam_family':
      return dammamFamilyTriggers;
    case 'riyadh_dental':
    default:
      return initialMarketingTriggers;
  }
}

export function getInitialLeadsForClinic(clinicId: string): ClinicWaitlistLead[] {
  switch (clinicId) {
    case 'jeddah_derma':
      return jeddahDermaLeads;
    case 'dammam_family':
      return dammamFamilyLeads;
    case 'riyadh_dental':
    default:
      return initialWaitlistLeads;
  }
}

export function getInitialAppointmentsForClinic(clinicId: string): Appointment[] {
  switch (clinicId) {
    case 'jeddah_derma':
      return jeddahDermaAppointments;
    case 'dammam_family':
      return dammamFamilyAppointments;
    case 'riyadh_dental':
    default:
      return initialAppointments;
  }
}
