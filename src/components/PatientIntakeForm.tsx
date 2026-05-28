/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, User, Phone, Mail, Award, CheckCircle2, AlertCircle, FileText, Check } from 'lucide-react';
import { PatientCRM } from '../types';

interface PatientIntakeFormProps {
  patients: PatientCRM[];
  setPatients: React.Dispatch<React.SetStateAction<PatientCRM[]>>;
  setSelectedPatientId: (id: string) => void;
  setActiveTab: (tab: any) => void;
  setTriggerLogMessages: React.Dispatch<React.SetStateAction<string[]>>;
  handleSimulateInteraction: (direction: 'incoming' | 'outgoing', pId: string, customText?: string) => void;
}

export default function PatientIntakeForm({
  patients,
  setPatients,
  setSelectedPatientId,
  setActiveTab,
  setTriggerLogMessages,
  handleSimulateInteraction
}: PatientIntakeFormProps) {
  // intake fields
  const [formData, setFormData] = useState({
    name: '',
    age: '25',
    gender: 'Female' as 'Female' | 'Male',
    whatsapp: '',
    email: '',
    city: 'Riyadh' as 'Riyadh' | 'Jeddah' | 'Dammam' | 'Khobar' | 'Mecca',
    notes: '',
    favService: 'Hollywood Smile',
    medicalHistory: [] as string[],
    privacyAgreed: false,
    signatureType: 'draw',
    signatureText: ''
  });

  const [customConcern, setCustomConcern] = useState('');
  const [submittedFile, setSubmittedFile] = useState<PatientCRM | null>(null);

  const availableMedicalConcerns = [
    'Bleeding gums',
    'Orthodontics brackets inquiry',
    'Sensitive skin/dermatology conditions',
    'Dry skin / collagen issues',
    'Interested in Hollywood Smile Veneers',
    'Previous dental surgeries'
  ];

  const toggleMedicalConcern = (concern: string) => {
    if (formData.medicalHistory.includes(concern)) {
      setFormData({
        ...formData,
        medicalHistory: formData.medicalHistory.filter(item => item !== concern)
      });
    } else {
      setFormData({
        ...formData,
        medicalHistory: [...formData.medicalHistory, concern]
      });
    }
  };

  const handleCustomConcernAdd = () => {
    if (!customConcern.trim()) return;
    if (!formData.medicalHistory.includes(customConcern)) {
      setFormData({
        ...formData,
        medicalHistory: [...formData.medicalHistory, customConcern]
      });
    }
    setCustomConcern('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.whatsapp || !formData.email) {
      alert('الرجاء تعبئة الحقول المطلوبة');
      return;
    }
    if (!formData.privacyAgreed) {
      alert('Please agree to the Saudi PDPL privacy compliance rules to submit medical intake files.');
      return;
    }

    // construct new PatientCRM
    const pId = 'p_intake_' + Date.now();
    const createdPatient: PatientCRM = {
      id: pId,
      demographics: {
        name: formData.name,
        age: Number(formData.age) || 25,
        gender: formData.gender,
        whatsapp: formData.whatsapp,
        email: formData.email,
        city: formData.city,
        notes: `INTAKE COMPLIANT REGISTRATION.\nMedical Concerns Log: [${formData.medicalHistory.join(', ')}]. \nPatient intake notes: ${formData.notes || 'None provided.'}`
      },
      visitsCount: 1,
      totalPayments: 500, // standard clinical diagnostic scan fee
      favoriteServices: [formData.favService],
      visits: [
        {
          id: 'v_intake_' + Date.now(),
          date: new Date().toISOString().split('T')[0],
          service: `${formData.favService} (Primary Scan & Consult)`,
          practitioner: 'Dr. Sarah Al-Ahmad',
          cost: 500,
          notes: 'Initial high-resolution 3D diagnostic scan completed via self-intake form sandbox.'
        }
      ],
      interactions: [
        {
          id: 'int_intake_1_' + Date.now(),
          type: 'incoming',
          channel: 'WhatsApp',
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          description: `Patient registered via secure Digital Intake form. Submitted signature of consent: [${formData.signatureText || formData.name}].`
        },
        {
          id: 'int_intake_2_' + Date.now(),
          type: 'outgoing',
          channel: 'WhatsApp',
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          description: `AI Assist Welcome Blast: "شكراً لتسجيل بياناتك يا ${formData.name}! تم إنشاء ملفك الطبي المتوافق مع نظام حماية البيانات (PDPL) بنجاح. سنرسل لك المواعيد المقترحة على الفور."`
        }
      ]
    };

    setPatients(prev => [createdPatient, ...prev]);
    setSubmittedFile(createdPatient);

    // Logging activity
    setTriggerLogMessages(prev => [
      `System: Created new PDPL-compliant patient file from self-intake form for ${formData.name}.`,
      ...prev
    ]);
  };

  const resetFormAndGoToCRM = () => {
    if (submittedFile) {
      setSelectedPatientId(submittedFile.id);
      setActiveTab('patients');
    }
    setSubmittedFile(null);
    setFormData({
      name: '',
      age: '25',
      gender: 'Female',
      whatsapp: '',
      email: '',
      city: 'Riyadh',
      notes: '',
      favService: 'Hollywood Smile',
      medicalHistory: [],
      privacyAgreed: false,
      signatureType: 'draw',
      signatureText: ''
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 sm:p-6 bg-white border border-slate-200/65 rounded-2xl shadow-sm animate-fade-in font-sans">
      
      {/* Arabic/English Intake Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-900 rounded-xl p-5 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
            Saudi Clinic Digital Intake Simulator
          </span>
          <h2 className="text-xl font-bold font-display mt-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            استمارة تسجيل المريض الرقمية (الشكاوى والموافقة)
          </h2>
          <p className="text-slate-200 text-xs font-light mt-0.5 max-w-xl">
            This simulator demonstrates the exact intake layout a prospective patient sees on their smartphone after scanning a QR code or receiving a WhatsApp Link.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-black/20 p-2.5 rounded-lg border border-white/5 text-[11px] font-mono whitespace-nowrap">
          <span className="text-emerald-400">● Status:</span> PDPL Local Encrypted
        </div>
      </div>

      {submittedFile ? (
        <div className="p-8 text-center bg-emerald-50/40 border border-emerald-200 rounded-xl space-y-5 animate-fade-in">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-slate-900 font-display">تم إنشاء ملفك الطبي بنجاح!</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              The clinical file for <strong>{submittedFile.demographics.name}</strong> was committed to the Saudi Cloud Workspace. You can now view their expanded demographics, favorite services, and edit details directly in the CRM Tab.
            </p>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={resetFormAndGoToCRM}
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
            >
              Analyze inside Social CRM Tab →
            </button>
            <button
              onClick={() => setSubmittedFile(null)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 text-xs font-semibold rounded-xl"
            >
              Simulate Another Form Intake
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100">
            
            {/* Left Column: Demographics */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono border-b pb-1">1. Demographics & Contact (البيانات الشخصية)</h3>
              
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-705 font-semibold mb-1">Full Name (الاسم الكامل) <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <User className="absolute inset-y-0 left-3 text-slate-400 w-4 h-4 my-auto" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alanoud Al-Fayez"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 pl-9 pr-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-705 font-semibold mb-1">Age (العمر) <span className="text-rose-500">*</span></label>
                    <input
                      type="number"
                      required
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-705 font-semibold mb-1">Gender (الجنس)</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="Female">Female (أنثى)</option>
                      <option value="Male">Male (ذكر)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-705 font-semibold mb-1">WhatsApp Mobile (رقم الواتساب) <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Phone className="absolute inset-y-0 left-3 text-slate-400 w-4 h-4 my-auto" />
                    <input
                      type="text"
                      required
                      placeholder="+966 50 123 4567"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 pl-9 pr-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-705 font-semibold mb-1">Email (البريد الإلكتروني) <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <Mail className="absolute inset-y-0 left-3 text-slate-400 w-4 h-4 my-auto" />
                    <input
                      type="email"
                      required
                      placeholder="alanoud.fayez@outlook.sa"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 pl-9 pr-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-705 font-semibold mb-1">City (المدينة)</label>
                    <select
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="Riyadh">Riyadh (الرياض)</option>
                      <option value="Jeddah">Jeddah (جدة)</option>
                      <option value="Dammam">Dammam (الدمام)</option>
                      <option value="Khobar">Khobar (الخبر)</option>
                      <option value="Mecca">Mecca (مكة المكرمة)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-705 font-semibold mb-1">Intended Treatment</label>
                    <select
                      value={formData.favService}
                      onChange={(e) => setFormData({ ...formData, favService: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl text-xs focus:outline-none cursor-pointer text-teal-700 font-semibold"
                    >
                      <option value="Hollywood Smile">Hollywood Smile (ابتسامة هوليوود)</option>
                      <option value="Laser Hair Removal">Laser Hair Removal (ليزر إزالة الشعر)</option>
                      <option value="Botox Face Lift">Botox Lift (شد الوجه بالبوتوكس)</option>
                      <option value="Teeth Whitening">Laser Teeth Whitening (تبييض الأسنان بالليزر)</option>
                      <option value="Dental Implants">Dental Implants (زراعة الأسنان المعقدة)</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Medical History & Symptoms */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono border-b pb-1">2. Symptoms & Concerns (الشكاوى المرضية والتاريخ الطبي)</h3>
              
              <div className="space-y-3.5 text-xs">
                <span className="text-[11px] text-slate-500 font-medium block">Select any applying conditions (تحديد ما تشتكي منه):</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {availableMedicalConcerns.map((con, idx) => {
                    const active = formData.medicalHistory.includes(con);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleMedicalConcern(con)}
                        className={`p-2.5 border rounded-xl text-left cursor-pointer flex items-center gap-2 transition-all ${
                          active 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold' 
                            : 'bg-slate-50 border-slate-200 text-slate-650 hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                          active ? 'bg-emerald-600 border-emerald-605 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {active && <Check className="w-2.5 h-2.5" />}
                        </div>
                        <span className="text-[10.5px] truncate">{con}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Other specific complaint..."
                    value={customConcern}
                    onChange={(e) => setCustomConcern(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleCustomConcernAdd}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-xl font-bold border border-slate-200 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                <div>
                  <label className="block text-slate-705 font-semibold mb-1">Additional description and notes (ملاحظات إضافية للطبيب)</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your aesthetic goals or dental pain constraints here..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:border-emerald-500 h-24 resize-none"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Bottom Section: Privacy & Certified Signature block */}
          <div className="bg-slate-50/75 p-5 border border-slate-150 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            <div className="md:col-span-8 space-y-3">
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="privacyChecked"
                  required
                  checked={formData.privacyAgreed}
                  onChange={(e) => setFormData({ ...formData, privacyAgreed: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 mt-0.5 cursor-pointer"
                />
                <label htmlFor="privacyChecked" className="text-xs text-slate-700 leading-relaxed font-light select-none cursor-pointer">
                  <strong className="font-semibold text-slate-900 border-b border-emerald-600/30">Saudi PDPL Data Consent Agreement:</strong> وبموجب ذلك أوافق على معالجة وحفظ معلوماتي الطبية داخل أراضي المملكة العربية السعودية بشكل خاص ومشفر تماماً. I authorize this clinic and ClinicFlow systems to manage my medical intake file securely.
                </label>
              </div>

              <div className="text-[10.5px] text-slate-400 font-mono leading-relaxed max-w-xl">
                Privacy policy is issued in strict alignment with Saudi MoH clinical compliance regulations and data protection guidance. File encrypted with AES-256 digital seals.
              </div>
            </div>

            <div className="md:col-span-4 border-l border-slate-200/80 pl-4 space-y-2 text-xs">
              <label className="block text-slate-750 font-semibold">Digital Certified Consent Signature:</label>
              <input
                type="text"
                required
                placeholder="Type your full name to sign"
                value={formData.signatureText}
                onChange={(e) => setFormData({ ...formData, signatureText: e.target.value })}
                className="w-full bg-white border border-slate-200 px-3 py-2.5 rounded-xl font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
              <div className="text-[9px] text-slate-404 font-semibold text-right italic font-mono uppercase bg-slate-100 p-1.5 rounded">
                ✍️ {formData.signatureText || 'Patient Signed Seal'}
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setFormData({
                  name: '',
                  age: '25',
                  gender: 'Female',
                  whatsapp: '',
                  email: '',
                  city: 'Riyadh',
                  notes: '',
                  favService: 'Hollywood Smile',
                  medicalHistory: [],
                  privacyAgreed: false,
                  signatureType: 'draw',
                  signatureText: ''
                });
              }}
              className="px-4 py-2 text-slate-500 hover:text-slate-800 transition-colors text-xs font-semibold rounded-xl cursor-pointer"
            >
              Clear Values
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md tracking-wider transition-all self-end cursor-pointer font-sans"
            >
              Submit Clinical Intake Dossier 🇸🇦
            </button>
          </div>
        </form>
      )}

    </div>
  );
}
