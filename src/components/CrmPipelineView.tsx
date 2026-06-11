import React from 'react';
import { useClinicFlow } from '../context/ClinicFlowContext';

const stages = ['New Inquiry', 'Contacted', 'Consultation Booked', 'Converted/Active'] as const;

type Stage = typeof stages[number];

const CrmPipelineView: React.FC = () => {
  const { state, moveLead } = useClinicFlow();

  const mapStatusToStage = (s: string): Stage => {
    switch (s) {
      case 'New': return 'New Inquiry';
      case 'Contacted': return 'Contacted';
      case 'Demo Scheduled': return 'Consultation Booked';
      case 'Onboarded': return 'Converted/Active';
      default: return 'New Inquiry';
    }
  };

  const columns = stages.map(stage => ({
    stage,
    items: state.leadFeed.filter(l => mapStatusToStage(l.status) === stage)
  }));

  return (
    <div className="bg-slate-900 p-4 rounded">
      <h2 className="text-lg font-semibold text-slate-100 mb-3">HIPAA CRM Pipeline</h2>
      <div className="grid grid-cols-4 gap-3">
        {columns.map(col => (
          <div key={col.stage} className="bg-slate-800 p-2 rounded">
            <div className="flex items-center justify-between mb-2">
              <div className="text-slate-200 font-medium">{col.stage}</div>
              <div className="text-emerald-300">{col.items.length}</div>
            </div>
            <ul className="space-y-2">
              {col.items.map((i: any) => (
                <li key={i.id} className="bg-slate-700 p-2 rounded flex items-center justify-between">
                  <div>
                    <div className="text-slate-100">{i.contactName || i.clinicName}</div>
                    <div className="text-xs text-slate-300">{i.city} · {i.sourceChannel}</div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    {col.stage !== 'Converted/Active' && (
                      <button onClick={() => moveLead(i.id, col.stage === 'New Inquiry' ? 'Contacted' : (col.stage === 'Contacted' ? 'Demo Scheduled' : 'Onboarded'))} className="px-2 py-1 bg-emerald-600 text-white rounded text-xs">Move</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CrmPipelineView;
