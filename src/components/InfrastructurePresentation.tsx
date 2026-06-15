import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Calendar,
  CheckCircle2,
  Cpu,
  Database,
  DollarSign,
  FileText,
  Gauge,
  GitBranch,
  Layers,
  LockKeyhole,
  Moon,
  Network,
  Route,
  ServerCog,
  ShieldCheck,
  Sun,
  Users,
  Workflow,
} from 'lucide-react';
import infraIllustration from '../assets/infrastructure_illustration.png';
import gpuCardImg from '../assets/gpu_card.png';
import clinicFlowInfra from '../assets/clinicflow_infra.png';

interface Props {
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

type SlideConfig = {
  id: number;
  kicker: string;
  title: string;
  proof: string;
  Icon: typeof Layers;
};

const slides: SlideConfig[] = [
  { id: 0, kicker: 'Architecture Spine', title: 'ClinicFlow is designed as a secure operating system, not a collection of integrations.', proof: 'Methodology from business outcomes to deployment diagrams', Icon: Workflow },
  { id: 1, kicker: 'Platform Map', title: 'Every patient interaction enters through one governed architecture boundary.', proof: 'System-wide infrastructure illustration', Icon: Network },
  { id: 2, kicker: 'Ingress Control', title: 'APISIX and Logto turn every API call into a verified, role-aware request.', proof: 'Gateway and identity verification flow', Icon: Route },
  { id: 3, kicker: 'Service Design', title: 'Domain isolation lets clinic modules scale independently without weakening security.', proof: 'Gateway plugin and module API model', Icon: Layers },
  { id: 4, kicker: 'Data Model', title: 'The family registry supports real Saudi care patterns while preserving consent boundaries.', proof: 'Relational schema and business rules', Icon: Database },
  { id: 5, kicker: 'Access Model', title: 'Multi-entity roles keep owners, branches, providers, channels, and auditors separated.', proof: 'Role hierarchy and permitted action matrix', Icon: Users },
  { id: 6, kicker: 'Capacity', title: 'Dedicated node pools isolate web traffic, background work, and AI inference load.', proof: 'Kubernetes production topology', Icon: ServerCog },
  { id: 7, kicker: 'Compliance', title: 'Security controls are enforced at the edge, the data layer, and the audit trail.', proof: 'PDPL, MOH, encryption, and logging controls', Icon: ShieldCheck },
  { id: 8, kicker: 'Roadmap', title: 'The eight-month path moves from sandbox proof to production handoff with clear gates.', proof: 'Implementation timeline by month', Icon: Calendar },
  { id: 9, kicker: 'Cost Model', title: 'The run-rate is predictable, with GPU decisions separated into cloud OpEx and local CapEx.', proof: 'Monthly infrastructure budget and CapEx summary', Icon: DollarSign },
  { id: 10, kicker: 'Operations', title: 'Runbooks convert architecture into repeatable recovery, monitoring, and release discipline.', proof: 'Failover and verification operating model', Icon: Gauge },
  { id: 11, kicker: 'Local AI', title: 'On-premise GPU inference keeps sensitive workloads near the clinic boundary.', proof: 'Local GPU processing and security model', Icon: Cpu },
];

const methodology = [
  { label: 'Business Outcomes', detail: 'Booking conversion, lead capture, compliance, and clinic operating metrics.', Icon: Users },
  { label: 'Architecture Pattern', detail: 'Stateless services, event-driven workers, APISIX ingress, and GPU inference pools.', Icon: Workflow },
  { label: 'Data Flow', detail: 'Tokenized requests move from channel entry points into isolated tenant records.', Icon: GitBranch },
  { label: 'Stack Selection', detail: 'APISIX, Logto, PostgreSQL, Redis, Kubernetes, and local Saudi deployment boundaries.', Icon: ServerCog },
  { label: 'C4 Diagrams', detail: 'Context, container, and component views keep executives and engineers aligned.', Icon: FileText },
];

const modules = [
  ['Social CRM', 'Patient files, intake checklists, and synchronization tasks.'],
  ['Automation Triggers', 'Worker queues for reminders, confirmations, and recovery follow-ups.'],
  ['Publishing', 'Campaign queues across Instagram, WhatsApp, Snapchat, and attribution signals.'],
  ['External Booking', 'Adapters normalize SimplyBook, Medulink, and CRM scheduling payloads.'],
];

const roleRows = [
  ['Brand / Merchant', 'Global concept', 'brand_owner, merchant_admin', 'Financials, branches, integrations'],
  ['Branch / Clinic', 'Physical site', 'clinic_manager, receptionist', 'Calendar, walk-ins, campaigns'],
  ['Provider', 'Doctor or nurse', 'practitioner_doctor, nurse', 'Intake, notes, services'],
  ['Social Channel', 'Instagram / WhatsApp', 'marketing_agent, bot_account', 'Lead chats, replies, publishing'],
  ['Compliance', 'MOH / auditor', 'compliance_auditor', 'Encrypted exports, audit review'],
];

const timeline = [
  ['M1', 'Sandbox bootstrapping', 'APISIX staging, Logto container, test profiles'],
  ['M2', 'Gateway hardening', 'Route limits, JWKS verification, token checks'],
  ['M3', 'Core integration', 'App clusters, booking adapters, SMS and WhatsApp triggers'],
  ['M4', 'Family data rollout', 'Guardian links, consent validation, billing delegation'],
  ['M5', 'Compliance audit', 'Penetration testing, residency walls, auditor roles'],
  ['M6', 'Scale tuning', 'Capacity tests against simulated marketing peaks'],
  ['M7', 'Pilot launch', 'Beta verification across selected clinic branches'],
  ['M8', 'Production handoff', 'Operations manual, backups, recovery rehearsal'],
];

const budgetRows = [
  ['APISIX ingress', 'Gateway nodes', '$200'],
  ['Logto identity', 'Auth cluster', '$160'],
  ['Web / worker nodes', 'K8s compute', '$320'],
  ['Managed PostgreSQL', 'Data layer', '$1,200'],
  ['Cloud GPU inference', 'AI compute', '$3,000'],
  ['SMS / WhatsApp', 'External modules', '$450'],
  ['Observability', 'Ops layer', '$350'],
];

const slideVariants = {
  enter: { opacity: 0, y: 18, scale: 0.985 },
  center: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -14, scale: 0.99 },
};

export default function InfrastructurePresentation({ theme = 'dark', toggleTheme }: Props) {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];
  const progress = useMemo(() => ((current + 1) / slides.length) * 100, [current]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'PageDown') setCurrent((value) => Math.min(value + 1, slides.length - 1));
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') setCurrent((value) => Math.max(value - 1, 0));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [current]);

  const gotoSlide = (index: number) => setCurrent(Math.max(0, Math.min(index, slides.length - 1)));
  const isDark = theme === 'dark';
  const rootClass = isDark ? 'bg-[#070b12] text-slate-100' : 'bg-[#f7f8f5] text-slate-950';
  const panelClass = isDark
    ? 'border-white/10 bg-white/[0.055] shadow-[0_24px_80px_rgba(0,0,0,0.46)]'
    : 'border-slate-200 bg-white/85 shadow-[0_24px_80px_rgba(15,23,42,0.10)]';
  const softPanelClass = isDark ? 'border-white/10 bg-slate-950/45' : 'border-slate-200 bg-slate-50/90';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const bodyText = isDark ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className={`relative min-h-screen overflow-hidden font-sans transition-colors duration-500 ${rootClass}`}>
      <div className="pointer-events-none absolute inset-0">
        <div className={`absolute inset-0 ${isDark ? 'bg-[radial-gradient(circle_at_18%_12%,rgba(20,184,166,0.18),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(14,165,233,0.15),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.045),transparent_34%)]' : 'bg-[radial-gradient(circle_at_15%_12%,rgba(20,184,166,0.16),transparent_30%),radial-gradient(circle_at_84%_16%,rgba(59,130,246,0.12),transparent_28%)]'}`} />
        <div className={`absolute inset-0 opacity-[0.18] ${isDark ? 'bg-[linear-gradient(rgba(255,255,255,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.055)_1px,transparent_1px)]' : 'bg-[linear-gradient(rgba(15,23,42,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.06)_1px,transparent_1px)]'} bg-[size:56px_56px]`} />
      </div>

      <header className={`sticky top-0 z-50 border-b backdrop-blur-2xl ${isDark ? 'border-white/10 bg-[#070b12]/82' : 'border-slate-200 bg-[#f7f8f5]/82'}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-emerald-300/25 bg-emerald-400/10 text-emerald-300">
                <Network className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-300">ClinicFlow</div>
                <div className={`text-xs ${mutedText}`}>Infrastructure and API architecture</div>
              </div>
            </div>
          </div>

          <div className="hidden min-w-0 flex-1 items-center justify-center px-8 lg:flex">
            <div className={`h-1.5 w-full max-w-xl overflow-hidden rounded-full ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
              <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-400" animate={{ width: `${progress}%` }} transition={{ duration: 0.35 }} />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {toggleTheme && (
              <button onClick={toggleTheme} className={`grid h-10 w-10 place-items-center rounded-full border transition ${isDark ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-slate-200 bg-white hover:bg-slate-100'}`} aria-label="Toggle theme">
                {isDark ? <Sun className="h-4 w-4 text-amber-200" /> : <Moon className="h-4 w-4 text-slate-700" />}
              </button>
            )}
            <a href="/" className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${isDark ? 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}`}>
              Back to Demo
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl grid-cols-1 gap-5 px-4 py-4 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-8">
        <aside className={`hidden rounded-[28px] border p-4 backdrop-blur-2xl lg:block ${panelClass}`}>
          <div className="mb-4 px-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Deck Flow</div>
          <div className="space-y-1.5">
            {slides.map((item, index) => (
              <button
                key={item.id}
                onClick={() => gotoSlide(index)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                  index === current
                    ? 'bg-emerald-300 text-slate-950 shadow-[0_14px_35px_rgba(16,185,129,0.22)]'
                    : isDark
                      ? 'text-slate-400 hover:bg-white/7 hover:text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${index === current ? 'bg-slate-950 text-emerald-200' : isDark ? 'bg-white/7 text-slate-300' : 'bg-white text-slate-500'}`}>
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em]">{item.kicker}</span>
                  <span className="block truncate text-xs opacity-80">{item.proof}</span>
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="min-w-0">
          <div className={`mb-4 rounded-[28px] border p-4 backdrop-blur-2xl ${panelClass}`}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-4xl">
                <div className="mb-3 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-2xl border border-emerald-300/25 bg-emerald-300/10 text-emerald-300">
                    <slide.Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">{slide.kicker}</div>
                    <div className={`text-sm ${mutedText}`}>Slide {current + 1} of {slides.length}</div>
                  </div>
                </div>
                <h1 className="max-w-5xl text-balance text-3xl font-semibold leading-[1.06] tracking-normal sm:text-4xl">{slide.title}</h1>
              </div>
              <div className={`max-w-sm rounded-2xl border p-3 ${softPanelClass}`}>
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Proof Object</div>
                <p className={`mt-2 text-sm leading-6 ${bodyText}`}>{slide.proof}</p>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.34, ease: 'easeOut' }}
              className={`min-h-[440px] rounded-[32px] border p-5 backdrop-blur-2xl sm:p-6 ${panelClass}`}
            >
              {current === 0 && <MethodologySlide panelClass={softPanelClass} bodyText={bodyText} mutedText={mutedText} isDark={isDark} />}
              {current === 1 && <ImageSlide image={infraIllustration} caption="Patients, channels, APISIX, Logto, service modules, data stores, and observability shown as one governed platform." isDark={isDark} />}
              {current === 2 && <ImageSlide image={clinicFlowInfra} caption="Token verification happens before traffic reaches stateless service modules, preserving tenant and role boundaries." isDark={isDark} />}
              {current === 3 && <ModulesSlide panelClass={softPanelClass} bodyText={bodyText} isDark={isDark} />}
              {current === 4 && <DataModelSlide panelClass={softPanelClass} bodyText={bodyText} isDark={isDark} />}
              {current === 5 && <RolesSlide rows={roleRows} bodyText={bodyText} isDark={isDark} />}
              {current === 6 && <CapacitySlide panelClass={softPanelClass} bodyText={bodyText} mutedText={mutedText} isDark={isDark} />}
              {current === 7 && <ComplianceSlide panelClass={softPanelClass} bodyText={bodyText} />}
              {current === 8 && <TimelineSlide bodyText={bodyText} isDark={isDark} />}
              {current === 9 && <BudgetSlide bodyText={bodyText} isDark={isDark} />}
              {current === 10 && <RunbookSlide panelClass={softPanelClass} bodyText={bodyText} />}
              {current === 11 && <GpuSlide image={gpuCardImg} panelClass={softPanelClass} bodyText={bodyText} isDark={isDark} />}
            </motion.div>
          </AnimatePresence>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              <button onClick={() => gotoSlide(current - 1)} disabled={current === 0} className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-35 ${isDark ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-slate-200 bg-white hover:bg-slate-100'}`}>
                <ArrowLeft className="h-4 w-4" /> Previous
              </button>
              <button onClick={() => gotoSlide(current + 1)} disabled={current === slides.length - 1} className="inline-flex items-center gap-2 rounded-full bg-emerald-300 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-40">
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {slides.map((item, index) => (
                <button key={item.id} onClick={() => gotoSlide(index)} className={`h-2.5 rounded-full transition ${index === current ? 'w-9 bg-emerald-300' : isDark ? 'w-2.5 bg-white/18 hover:bg-white/40' : 'w-2.5 bg-slate-300 hover:bg-slate-500'}`} aria-label={`Go to ${item.kicker}`} />
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function MethodologySlide({ panelClass, bodyText, mutedText, isDark }: { panelClass: string; bodyText: string; mutedText: string; isDark: boolean }) {
  return (
    <div className="grid h-full gap-6 xl:grid-cols-[1fr_340px]">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {methodology.map((step, index) => (
          <motion.div key={step.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className={`relative min-h-[190px] rounded-[26px] border p-5 ${panelClass}`}>
            <div className="mb-5 flex items-center justify-between">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300 text-slate-950">
                <step.Icon className="h-5 w-5" />
              </div>
              <span className={`text-sm font-black ${isDark ? 'text-white/25' : 'text-slate-300'}`}>0{index + 1}</span>
            </div>
            <h3 className="text-lg font-semibold">{step.label}</h3>
            <p className={`mt-4 text-sm leading-6 ${bodyText}`}>{step.detail}</p>
          </motion.div>
        ))}
      </div>
      <div className={`rounded-[26px] border p-6 ${panelClass}`}>
        <div className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Executive Read</div>
        <p className={`mt-4 text-2xl font-semibold leading-tight`}>The buyer sees a disciplined path from strategy to deployable infrastructure.</p>
        <p className={`mt-5 text-sm leading-6 ${mutedText}`}>This slide frames the rest of the discussion: every technical decision maps back to compliance, scale, patient privacy, and clinic revenue operations.</p>
      </div>
    </div>
  );
}

function ImageSlide({ image, caption, isDark }: { image: string; caption: string; isDark: boolean }) {
  return (
    <div className="flex h-full flex-col gap-5">
      <div className={`relative flex min-h-[430px] items-center justify-center overflow-hidden rounded-[28px] border p-4 ${isDark ? 'border-white/10 bg-black/40' : 'border-slate-200 bg-slate-100'}`}>
        <img src={image} alt="ClinicFlow infrastructure architecture" className="max-h-[520px] w-full object-contain drop-shadow-2xl" />
      </div>
      <div className={`flex items-start gap-3 rounded-2xl border p-4 ${isDark ? 'border-emerald-300/20 bg-emerald-300/8' : 'border-emerald-200 bg-emerald-50'}`}>
        <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
        <p className={`text-sm leading-6 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{caption}</p>
      </div>
    </div>
  );
}

function ModulesSlide({ panelClass, bodyText, isDark }: { panelClass: string; bodyText: string; isDark: boolean }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <div className={`rounded-[28px] border p-6 ${panelClass}`}>
        <div className="mb-6 flex items-center gap-3">
          <Network className="h-6 w-6 text-cyan-300" />
          <h2 className="text-2xl font-semibold">Gateway policy before service routing</h2>
        </div>
        {['Logto JWT verification', 'Key authentication for external clients', 'Path-based routing into service domains', 'Rate limits and traffic filtering at the edge'].map((item) => (
          <div key={item} className={`mb-3 flex items-center gap-3 rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'}`}>
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
            <span className={`text-sm ${bodyText}`}>{item}</span>
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {modules.map(([name, detail]) => (
          <div key={name} className={`rounded-[24px] border p-5 ${panelClass}`}>
            <div className="mb-4 h-1.5 w-12 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300" />
            <h3 className="text-lg font-semibold">{name}</h3>
            <p className={`mt-3 text-sm leading-6 ${bodyText}`}>{detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DataModelSlide({ panelClass, bodyText, isDark }: { panelClass: string; bodyText: string; isDark: boolean }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className={`rounded-[28px] border p-6 font-mono text-xs leading-6 ${isDark ? 'border-white/10 bg-slate-950/80 text-slate-300' : 'border-slate-200 bg-slate-950 text-slate-200'}`}>
        <div className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">PostgreSQL Schema</div>
        <pre className="whitespace-pre-wrap">{`TABLE patients (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  whatsapp VARCHAR UNIQUE,
  is_family_head BOOLEAN DEFAULT FALSE,
  family_head_id VARCHAR REFERENCES patients(id),
  relationship_to_head VARCHAR,
  national_id_hash VARCHAR UNIQUE,
  date_of_birth DATE NOT NULL
);

TABLE family_booking_delegations (
  id VARCHAR PRIMARY KEY,
  family_head_id VARCHAR REFERENCES patients(id),
  dependent_id VARCHAR REFERENCES patients(id),
  allowed_to_view_records BOOLEAN DEFAULT FALSE,
  authorized_signature_url VARCHAR
);`}</pre>
      </div>
      <div className="space-y-4">
        {[
          ['Booking delegation', 'A family head can schedule, reschedule, or pay for linked dependents.'],
          ['Consent boundary', 'Adults must opt in before detailed records become visible to a guardian.'],
          ['Unified invoicing', 'Balances can be grouped at family level without merging clinical records.'],
        ].map(([title, detail]) => (
          <div key={title} className={`rounded-[24px] border p-5 ${panelClass}`}>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className={`mt-2 text-sm leading-6 ${bodyText}`}>{detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RolesSlide({ rows, bodyText, isDark }: { rows: string[][]; bodyText: string; isDark: boolean }) {
  return (
    <div className={`overflow-hidden rounded-[28px] border ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
      <div className={`grid grid-cols-[1fr_1fr_1.25fr_1.35fr] gap-px text-xs font-bold uppercase tracking-[0.12em] ${isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
        {['Entity', 'Scope', 'Roles', 'Permitted Actions'].map((head) => <div key={head} className={`p-4 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>{head}</div>)}
      </div>
      {rows.map((row, index) => (
        <div key={row[0]} className={`grid grid-cols-[1fr_1fr_1.25fr_1.35fr] gap-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`}>
          {row.map((cell, cellIndex) => (
            <div key={cell} className={`p-4 text-sm leading-6 ${cellIndex === 0 ? 'font-semibold text-emerald-300' : bodyText} ${isDark ? index % 2 ? 'bg-white/[0.045]' : 'bg-slate-950/45' : index % 2 ? 'bg-white' : 'bg-slate-50'}`}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function CapacitySlide({ panelClass, bodyText, mutedText, isDark }: { panelClass: string; bodyText: string; mutedText: string; isDark: boolean }) {
  const pools = [
    ['Web and Ingress', 'APISIX instances, public widgets, campaign spikes', 'Autoscale'],
    ['Workers', 'WhatsApp broadcasts, SMS reminders, external sync', 'Queue-backed'],
    ['Inference GPU', 'LLM execution and image categorization', 'Isolated'],
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {pools.map(([name, detail, tag]) => (
          <div key={name} className={`rounded-[26px] border p-6 ${panelClass}`}>
            <div className="mb-8 inline-flex rounded-full bg-cyan-300/12 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-cyan-300">{tag}</div>
            <h3 className="text-2xl font-semibold">{name}</h3>
            <p className={`mt-4 text-sm leading-6 ${bodyText}`}>{detail}</p>
          </div>
        ))}
      </div>
      <div className={`rounded-[26px] border p-5 ${isDark ? 'border-emerald-300/20 bg-emerald-300/8' : 'border-emerald-200 bg-emerald-50'}`}>
        <p className={`text-sm leading-6 ${mutedText}`}>Staging uses an isolated sandbox namespace with test users such as <span className="font-mono text-emerald-300">naseem</span>, keeping production metrics clean during verification.</p>
      </div>
    </div>
  );
}

function ComplianceSlide({ panelClass, bodyText }: { panelClass: string; bodyText: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {[
        ['Gateway enforcement', 'APISIX parses JWTs, validates permissions, and blocks requests before service access.', ShieldCheck],
        ['Encrypted records', 'TLS in transit, AES-256 at rest, and key rotation for integration secrets.', LockKeyhole],
        ['Saudi residency', 'Patient data is pinned to local storage boundaries with PostgreSQL geo restrictions.', Database],
        ['Audit trail', 'Every patient record, consent, and family relationship modification is logged.', FileText],
      ].map(([title, detail, Icon]) => (
        <div key={title as string} className={`rounded-[26px] border p-6 ${panelClass}`}>
          {React.createElement(Icon as typeof ShieldCheck, { className: 'mb-6 h-7 w-7 text-emerald-300' })}
          <h3 className="text-2xl font-semibold">{title as string}</h3>
          <p className={`mt-4 text-sm leading-6 ${bodyText}`}>{detail as string}</p>
        </div>
      ))}
    </div>
  );
}

function TimelineSlide({ bodyText, isDark }: { bodyText: string; isDark: boolean }) {
  return (
    <div className="grid gap-3">
      {timeline.map(([month, title, detail], index) => (
        <div key={month} className="grid grid-cols-[64px_1fr] items-stretch gap-4">
          <div className="flex flex-col items-center">
            <div className={`grid h-12 w-12 place-items-center rounded-full text-sm font-black ${index < 4 ? 'bg-emerald-300 text-slate-950' : isDark ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700'}`}>{month}</div>
            {index < timeline.length - 1 && <div className={`mt-2 h-full w-px ${isDark ? 'bg-white/12' : 'bg-slate-250'}`} />}
          </div>
          <div className={`rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'}`}>
            <h3 className="font-semibold">{title}</h3>
            <p className={`mt-1 text-sm ${bodyText}`}>{detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function BudgetSlide({ bodyText, isDark }: { bodyText: string; isDark: boolean }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-2">
        {budgetRows.map(([item, layer, cost]) => (
          <div key={item} className={`grid grid-cols-[1.2fr_1fr_100px] items-center rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'}`}>
            <div className="font-semibold">{item}</div>
            <div className={`text-sm ${bodyText}`}>{layer}</div>
            <div className="text-right font-mono text-sm font-bold text-emerald-300">{cost}</div>
          </div>
        ))}
      </div>
      <div className={`rounded-[28px] border p-6 ${isDark ? 'border-emerald-300/20 bg-emerald-300/8' : 'border-emerald-200 bg-emerald-50'}`}>
        <div className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">Expected Run Rate</div>
        <div className="mt-4 text-5xl font-semibold">$5.68k</div>
        <p className={`mt-3 text-sm leading-6 ${bodyText}`}>Estimated monthly OpEx before usage spikes.</p>
        <div className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Hardware CapEx</div>
        <div className="mt-3 text-3xl font-semibold">$16k</div>
        <p className={`mt-3 text-sm leading-6 ${bodyText}`}>Two local GPU machines for data-sensitive AI workloads.</p>
      </div>
    </div>
  );
}

function RunbookSlide({ panelClass, bodyText }: { panelClass: string; bodyText: string }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {[
        ['Failover', 'PostgreSQL replication and APISIX health checks route around failing nodes in under two seconds.'],
        ['Sandbox audits', 'Mocked webhooks simulate SimplyBook and Medulink load before production changes ship.'],
        ['Observability', 'Prometheus and Grafana expose latency, retries, queue depth, and health degradation.'],
      ].map(([title, detail]) => (
        <div key={title} className={`min-h-[300px] rounded-[26px] border p-6 ${panelClass}`}>
          <div className="mb-10 h-1.5 w-16 rounded-full bg-gradient-to-r from-emerald-300 to-cyan-300" />
          <h3 className="text-2xl font-semibold">{title}</h3>
          <p className={`mt-5 text-sm leading-6 ${bodyText}`}>{detail}</p>
        </div>
      ))}
    </div>
  );
}

function GpuSlide({ image, panelClass, bodyText, isDark }: { image: string; panelClass: string; bodyText: string; isDark: boolean }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <div className={`flex items-center justify-center rounded-[28px] border p-8 ${isDark ? 'border-white/10 bg-black/35' : 'border-slate-200 bg-slate-100'}`}>
        <img src={image} alt="NVIDIA GPU card" className="max-h-[380px] object-contain drop-shadow-2xl" />
      </div>
      <div className="grid gap-4">
        {[
          ['Secure inference', 'AI triage and image analysis can run without exposing raw sensitive data to external model APIs.'],
          ['Zero-trust flow', 'Tokenized processing stays inside the clinic or approved local boundary.'],
          ['Cost control', 'Local inference avoids per-token exposure for high-volume workflows.'],
        ].map(([title, detail]) => (
          <div key={title} className={`rounded-[24px] border p-5 ${panelClass}`}>
            <h3 className="text-xl font-semibold">{title}</h3>
            <p className={`mt-2 text-sm leading-6 ${bodyText}`}>{detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
