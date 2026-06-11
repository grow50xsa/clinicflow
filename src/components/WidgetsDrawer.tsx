import React from 'react';

const WidgetsDrawer: React.FC = () => {
  return (
    <div className="bg-slate-900 p-4 rounded">
      <h2 className="text-lg font-semibold text-slate-100 mb-3">Intelli-Connect Widgets</h2>
      <div className="grid grid-cols-1 gap-3">
        <div className="bg-slate-800 p-3 rounded">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-slate-100 font-medium">2-Way SMS Floating Anchor</div>
              <div className="text-sm text-slate-300">Preview: persistent chat bubble for conversational leads.</div>
            </div>
            <div className="text-emerald-300">Embed Snippet</div>
          </div>
          <div className="mt-2 p-2 bg-slate-700 rounded text-slate-200">
            &lt;script src="https://cdn.clinicflow.ai/widgets/sms.js" data-clinic="riyadh_dental"&gt;&lt;/script&gt;
          </div>
        </div>

        <div className="bg-slate-800 p-3 rounded">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-slate-100 font-medium">HIPAA Patient Intake Form Builder</div>
              <div className="text-sm text-slate-300">Preview: secure intake with consent toggles and AES-256 labels.</div>
            </div>
            <div className="text-emerald-300">Form Preview</div>
          </div>
          <div className="mt-2 p-3 bg-slate-700 rounded text-slate-200">
            <div className="mb-2">Name · DOB · Contact · Health Concerns</div>
            <div className="text-xs">All data encrypted at rest. Audit trail enabled.</div>
          </div>
        </div>

        <div className="bg-slate-800 p-3 rounded">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-slate-100 font-medium">Clinical BMI / Assessment Widget</div>
              <div className="text-sm text-slate-300">Preview: quick patient triage and scoring embedded card.</div>
            </div>
            <div className="text-emerald-300">Preview</div>
          </div>
          <div className="mt-2 p-3 bg-slate-700 rounded text-slate-200">
            BMI: 24.1 · Risk: Low · Suggested Pathway: Preventative Care
          </div>
        </div>
      </div>
    </div>
  );
};

export default WidgetsDrawer;
