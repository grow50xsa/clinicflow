import React, { useState } from 'react';
import { ClinicFlowProvider } from '../context/ClinicFlowContext';
import SpocDashboard from './SpocDashboard';
import AiCampaignWorkspace from './AiCampaignWorkspace';
import CrmPipelineView from './CrmPipelineView';
import WidgetsDrawer from './WidgetsDrawer';

const tabs = ['Dashboard', 'AI Campaigns', 'CRM Pipeline', 'Widgets'] as const;

type Tab = typeof tabs[number];

const ClinicFlowShell: React.FC<{ clinicId?: string }> = ({ clinicId = 'riyadh_dental' }) => {
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');

  return (
    <ClinicFlowProvider clinicId={clinicId}>
      <div className="min-h-screen p-4">
        <header className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold text-slate-100">ClinicFlow — Unified Command Center</h1>
          <nav className="space-x-2">
            {tabs.map(t => (
              <button key={t} onClick={() => setActiveTab(t)} className={`px-3 py-1 rounded ${activeTab===t? 'bg-emerald-500 text-white': 'bg-slate-700 text-slate-200'}`}>
                {t}
              </button>
            ))}
          </nav>
        </header>

        <main className="grid grid-cols-12 gap-4">
          <section className="col-span-9">
            {activeTab === 'Dashboard' && <SpocDashboard />}
            {activeTab === 'AI Campaigns' && <AiCampaignWorkspace />}
            {activeTab === 'CRM Pipeline' && <CrmPipelineView />}
            {activeTab === 'Widgets' && <WidgetsDrawer />}
          </section>

          <aside className="col-span-3 bg-slate-800 p-3 rounded">
            <h3 className="text-slate-200 font-medium mb-2">Clinical Intelligence</h3>
            <p className="text-sm text-slate-300">Real-time counts and audit stream</p>
            <div className="mt-3 space-y-2">
              <div className="text-slate-100">Live Channels: Web Form · Two-Way SMS · GBP · Meta DMs</div>
              <div className="text-slate-200">Next Auto-Sync: 00:02</div>
            </div>
          </aside>
        </main>
      </div>
    </ClinicFlowProvider>
  );
};

export default ClinicFlowShell;
