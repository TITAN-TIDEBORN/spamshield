import { useState, useEffect, useCallback } from 'react';
import { useCallStore } from '../store/callStore';
import { useCallSimulation } from '../hooks/useCallSimulation';
import { api } from '../services/api';
import Charts from './Charts';
import CallHistoryTable from './CallHistoryTable';
import ManualSpamDetect from './ManualSpamDetect';

/* ── SVG Icons ──────────────────────────────────────────────────── */
const IconPhone = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const IconShieldCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>
  </svg>
);

const IconCheckCircle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>
  </svg>
);

const IconAlertTriangle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);

const IconPlay = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);

const IconChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const statCards = [
  { key: 'total', label: 'Total Calls', icon: IconPhone, color: 'text-blue', border: 'border-l-blue', bg: 'bg-blue-muted' },
  { key: 'spam', label: 'Spam Blocked', icon: IconShieldCheck, color: 'text-red', border: 'border-l-red', bg: 'bg-red-muted' },
  { key: 'genuine', label: 'Genuine', icon: IconCheckCircle, color: 'text-teal', border: 'border-l-teal', bg: 'bg-teal-muted' },
  { key: 'suspicious', label: 'Suspicious', icon: IconAlertTriangle, color: 'text-amber', border: 'border-l-amber', bg: 'bg-amber-muted' },
];

const scenarioTypes = [
  { type: null, label: 'Random Call' },
  { type: 'spam', label: 'Spam Call' },
  { type: 'fraud', label: 'Fraud Scam' },
  { type: 'genuine', label: 'Genuine Call' },
  { type: 'suspicious', label: 'Suspicious' },
];

export default function Dashboard({ onNavigate }) {
  const { state, dispatch } = useCallStore();
  const { simulateCall } = useCallSimulation();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showScenarios, setShowScenarios] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const data = await api.getCalls({ type: filter, search, limit: 50 });
      dispatch({ type: 'SET_HISTORY', calls: data.calls, stats: data.stats });
    } catch (err) {
      console.error('Failed to fetch calls:', err);
    }
  }, [dispatch, filter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSimulate = async (type) => {
    setShowScenarios(false);
    await simulateCall(type);
  };

  return (
    <div className="flex-1 w-full overflow-y-auto">
      <div className="w-full px-8 lg:px-12 py-8 space-y-7 max-w-[1400px]">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-down relative z-50">
          <div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">Dashboard</h1>
            <p className="text-text-muted text-sm mt-0.5">Monitor and manage your call screening</p>
          </div>
          <div className="relative self-start sm:self-auto z-50">
            <button
              id="simulate-call-btn"
              onClick={() => setShowScenarios(!showScenarios)}
              className="px-5 py-2.5 bg-accent hover:bg-accent-light text-white rounded-lg text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2"
            >
              <IconPlay />
              Simulate Call
              <IconChevronDown />
            </button>
            {showScenarios && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowScenarios(false)} />
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-52 card-raised overflow-hidden z-50 animate-slide-down py-1">
                  {scenarioTypes.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => handleSimulate(s.type)}
                      className="w-full px-4 py-2.5 text-center text-sm text-text-secondary hover:text-text-primary hover:bg-dark-600 transition-colors cursor-pointer"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((c, i) => {
            const Icon = c.icon;
            return (
              <div
                key={c.key}
                className={`card rounded-xl p-5 border-l-[3px] ${c.border} hover:card-hover transition-all animate-slide-up`}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-lg ${c.bg} flex items-center justify-center ${c.color}`}>
                    <Icon />
                  </div>
                  <span className={`text-3xl font-bold ${c.color}`}>
                    {state.stats[c.key] || 0}
                  </span>
                </div>
                <p className="text-xs text-text-muted font-medium">{c.label}</p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <Charts stats={state.stats} />

        {/* Manual Spam Detect */}
        <ManualSpamDetect />

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="flex gap-1.5 flex-wrap">
            {['all', 'genuine', 'suspicious', 'spam'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 h-10 rounded-lg text-xs font-semibold transition-colors cursor-pointer capitalize flex items-center justify-center ${
                  filter === f
                    ? 'bg-accent text-white'
                    : 'bg-dark-700 text-text-secondary hover:text-text-primary hover:bg-dark-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative flex-1 sm:max-w-sm ml-auto w-full sm:w-auto">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted flex items-center">
              <IconSearch />
            </div>
            <input
              type="text"
              placeholder="Search calls..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 h-10 card rounded-lg text-sm text-text-primary placeholder-text-muted bg-dark-800 outline-none focus:border-dark-400 transition-colors"
            />
          </div>
        </div>

        {/* Call History */}
        <CallHistoryTable calls={state.callHistory} />

        <div className="h-6" />
      </div>
    </div>
  );
}
