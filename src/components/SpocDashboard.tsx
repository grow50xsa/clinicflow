import React from 'react';
import { useClinicFlow } from '../context/ClinicFlowContext';
import { Lock } from 'lucide-react';

const SpocDashboard: React.FC = () => {
  const { state, moveLead } = useClinicFlow();

  const byChannel = state.leadFeed.reduce<Record<string, any[]>>((acc, l) => {
    acc[l.sourceChannel] = acc[l.sourceChannel] || [];
    acc[l.sourceChannel].push(l);
    return acc;
  }, {});

  return (
    <div className="bg-slate-900 p-4 rounded">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-100">SPOC Lead Feed</h2>
        <div className="text-sm text-slate-300">Secure · HIPAA-aware · AES-256 at rest <Lock className="inline-block ml-2" size={14} /></div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {Object.keys(byChannel).map(ch => (
          <div key={ch} className="bg-slate-800 p-3 rounded">
            <h3 className="text-slate-200 font-medium">{ch} <span className="text-sm text-emerald-400">{byChannel[ch].length}</span></h3>
            <ul className="mt-2 space-y-2 max-h-48 overflow-y-auto">
              {byChannel[ch].map((l: any) => (
                <li key={l.id} className="flex items-start justify-between bg-slate-700 p-2 rounded">
                  <div>
                    <div className="text-slate-100 font-medium">{l.clinicName}</div>
                    <div className="text-sm text-slate-300">{l.contactName || l.email || 'No contact name'} · {l.city}</div>
                    <div className="text-xs text-slate-400 mt-1">Token: {l.sourceToken}</div>
                  </div>
                  <div className="flex flex-col items-end space-y-1">
                    <button onClick={() => moveLead(l.id, 'Contacted')} className="px-2 py-1 text-xs bg-emerald-600 rounded text-white">Respond</button>
                    <button onClick={() => moveLead(l.id, 'Demo Scheduled')} className="px-2 py-1 text-xs bg-slate-600 rounded text-slate-100">Schedule Demo</button>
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

export default SpocDashboard;
