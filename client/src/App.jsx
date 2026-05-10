import { useState } from 'react';
import { CallProvider } from './store/callStore';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import IncomingCall from './components/IncomingCall';
import LiveConversation from './components/LiveConversation';
import CallResult from './components/CallResult';

/* ── SVG Icons ──────────────────────────────────────────────────── */
const IconShield = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const IconGrid = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
);

const IconSettings = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
);

function AppContent() {
  const [view, setView] = useState('dashboard');

  return (
    <div className="flex w-full h-full">
      {/* Sidebar */}
      <aside className="sidebar">
        {/* Brand */}
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white">
            <IconShield />
          </div>
          <div>
            <span className="text-sm font-bold text-text-primary tracking-tight">SpamShield</span>
            <span className="block text-[10px] text-text-muted font-medium">Call Screening</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <button
            onClick={() => setView('dashboard')}
            className={`sidebar-link relative ${view === 'dashboard' ? 'active' : ''}`}
          >
            <IconGrid />
            Dashboard
          </button>
          <button
            onClick={() => setView('settings')}
            className={`sidebar-link relative ${view === 'settings' ? 'active' : ''}`}
          >
            <IconSettings />
            Settings
          </button>
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-border">
          <p className="text-[10px] text-text-muted">v2.0 · AI Powered</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {view === 'dashboard' && <Dashboard onNavigate={setView} />}
        {view === 'settings' && <Settings onNavigate={setView} />}
      </main>

      {/* Call overlays — render on top of any view */}
      <IncomingCall />
      <LiveConversation />
      <CallResult />
    </div>
  );
}

export default function App() {
  return (
    <CallProvider>
      <AppContent />
    </CallProvider>
  );
}
