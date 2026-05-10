import { useState, useEffect } from 'react';
import { useCallStore } from '../store/callStore';
import { api } from '../services/api';

/* ── SVG Icons ──────────────────────────────────────────────────── */
const IconBot = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/>
  </svg>
);
const IconSliders = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>
  </svg>
);
const IconGlobe = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
  </svg>
);
const IconMic = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/>
  </svg>
);
const IconUsers = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>
);
const IconPlus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const languages = [
  { code: 'en-US', label: 'English' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'es-ES', label: 'Spanish' },
];

const personalities = [
  { id: 'professional', label: 'Professional', desc: 'Clear and formal' },
  { id: 'calm', label: 'Calm', desc: 'Slow and reassuring' },
  { id: 'energetic', label: 'Energetic', desc: 'Upbeat and friendly' },
];

export default function Settings({ onNavigate }) {
  const { state, dispatch } = useCallStore();
  const { settings } = state;
  const [contacts, setContacts] = useState({ trusted: [], blocked: [] });
  const [newContact, setNewContact] = useState({ name: '', number: '', type: 'trusted' });
  const [showAddContact, setShowAddContact] = useState(false);

  useEffect(() => {
    api.getContacts().then(setContacts).catch(() => {});
  }, []);

  const updateSetting = (key, value) => {
    dispatch({ type: 'UPDATE_SETTINGS', settings: { [key]: value } });
  };

  const addContact = async () => {
    if (!newContact.name || !newContact.number) return;
    try {
      if (newContact.type === 'trusted') {
        await api.addTrusted({ name: newContact.name, number: newContact.number });
      } else {
        await api.addBlocked({ name: newContact.name, number: newContact.number });
      }
      const updated = await api.getContacts();
      setContacts(updated);
      setNewContact({ name: '', number: '', type: 'trusted' });
      setShowAddContact(false);
    } catch (err) {
      console.error('Failed to add contact:', err);
    }
  };

  const removeContact = async (type, id) => {
    try {
      await api.deleteContact(type, id);
      const updated = await api.getContacts();
      setContacts(updated);
    } catch (err) {
      console.error('Failed to remove contact:', err);
    }
  };

  return (
    <div className="flex-1 w-full overflow-y-auto">
      <div className="w-full max-w-3xl px-8 lg:px-12 py-8 space-y-5">
        {/* Header */}
        <div className="animate-slide-down">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Settings</h1>
          <p className="text-text-muted text-sm mt-0.5">Customize your call screening preferences</p>
        </div>

        {/* Auto-Attend */}
        <div className="card rounded-xl p-5 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-muted flex items-center justify-center text-blue">
                <IconBot />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-primary">Auto-Attend</h3>
                <p className="text-xs text-text-muted mt-0.5">AI automatically answers incoming calls</p>
              </div>
            </div>
            <div
              className={`toggle-track ${settings.autoAttend ? 'active' : ''}`}
              onClick={() => updateSetting('autoAttend', !settings.autoAttend)}
            >
              <div className="toggle-thumb" />
            </div>
          </div>
        </div>

        {/* Detection Sensitivity */}
        <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.04s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-amber-muted flex items-center justify-center text-amber">
              <IconSliders />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text-primary">Detection Sensitivity</h3>
              <p className="text-xs text-text-muted mt-0.5">Higher = more aggressive spam detection</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-text-muted font-medium w-8">Low</span>
            <div className="relative flex-1">
              <input
                type="range" min="10" max="90"
                value={settings.sensitivity}
                onChange={(e) => updateSetting('sensitivity', parseInt(e.target.value))}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-dark-500
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:cursor-pointer"
              />
            </div>
            <span className="text-xs text-text-muted font-medium w-8">High</span>
            <span className="text-sm font-bold text-accent w-10 text-right">{settings.sensitivity}%</span>
          </div>
        </div>

        {/* Language */}
        <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.08s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-teal-muted flex items-center justify-center text-teal">
              <IconGlobe />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">Preferred Language</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => updateSetting('language', lang.code)}
                className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  settings.language === lang.code
                    ? 'bg-accent text-white'
                    : 'bg-dark-700 text-text-secondary hover:text-text-primary hover:bg-dark-600'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Personality */}
        <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.12s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-blue-muted flex items-center justify-center text-blue">
              <IconMic />
            </div>
            <h3 className="text-sm font-semibold text-text-primary">AI Voice Personality</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {personalities.map((p) => (
              <button
                key={p.id}
                onClick={() => updateSetting('voicePersonality', p.id)}
                className={`p-4 rounded-lg text-center transition-colors cursor-pointer ${
                  settings.voicePersonality === p.id
                    ? 'bg-accent/10 border border-accent/30 text-accent-light'
                    : 'bg-dark-700 hover:bg-dark-600 border border-transparent'
                }`}
              >
                <div className="text-sm font-semibold text-text-primary">{p.label}</div>
                <div className="text-[11px] text-text-muted mt-1">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Contacts */}
        <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.16s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-muted flex items-center justify-center text-amber">
                <IconUsers />
              </div>
              <h3 className="text-sm font-semibold text-text-primary">Contacts</h3>
            </div>
            <button
              onClick={() => setShowAddContact(!showAddContact)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-dark-700 text-text-secondary text-xs font-medium hover:bg-dark-600 hover:text-text-primary transition-colors cursor-pointer"
            >
              <IconPlus /> Add
            </button>
          </div>

          {showAddContact && (
            <div className="mb-4 p-4 rounded-lg bg-dark-700 border border-border space-y-3 animate-slide-down">
              <input type="text" placeholder="Name" value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-dark-800 text-sm text-text-primary placeholder-text-muted outline-none border border-border focus:border-dark-400 transition-colors" />
              <input type="text" placeholder="Phone number" value={newContact.number}
                onChange={(e) => setNewContact({ ...newContact, number: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-dark-800 text-sm text-text-primary placeholder-text-muted outline-none border border-border focus:border-dark-400 transition-colors" />
              <div className="flex gap-2">
                <button onClick={() => setNewContact({ ...newContact, type: 'trusted' })}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    newContact.type === 'trusted' ? 'bg-teal-muted text-teal-light' : 'bg-dark-800 text-text-muted'
                  }`}>Trusted</button>
                <button onClick={() => setNewContact({ ...newContact, type: 'blocked' })}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    newContact.type === 'blocked' ? 'bg-red-muted text-red-light' : 'bg-dark-800 text-text-muted'
                  }`}>Blocked</button>
              </div>
              <button onClick={addContact}
                className="w-full py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-light transition-colors cursor-pointer">
                Save Contact
              </button>
            </div>
          )}

          {/* Trusted */}
          <div className="mb-3">
            <p className="text-xs text-teal font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-teal rounded-full" /> Trusted ({contacts.trusted?.length || 0})
            </p>
            <div className="space-y-0.5">
              {(contacts.trusted || []).map((c) => (
                <div key={c.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-dark-700 transition-colors group">
                  <div>
                    <p className="text-sm text-text-primary font-medium">{c.name}</p>
                    <p className="text-xs text-text-muted">{c.number}</p>
                  </div>
                  <button onClick={() => removeContact('trusted', c.id)}
                    className="text-text-muted hover:text-red cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <IconX />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Blocked */}
          <div>
            <p className="text-xs text-red font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-red rounded-full" /> Blocked ({contacts.blocked?.length || 0})
            </p>
            <div className="space-y-0.5">
              {(contacts.blocked || []).map((c) => (
                <div key={c.id} className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-dark-700 transition-colors group">
                  <div>
                    <p className="text-sm text-text-primary font-medium">{c.name}</p>
                    <p className="text-xs text-text-muted">{c.number}</p>
                  </div>
                  <button onClick={() => removeContact('blocked', c.id)}
                    className="text-text-muted hover:text-red cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                    <IconX />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
}
