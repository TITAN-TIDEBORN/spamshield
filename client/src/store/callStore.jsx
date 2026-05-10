import { createContext, useContext, useReducer, useCallback } from 'react';

const CallContext = createContext(null);

const defaultSettings = {
  autoAttend: true,
  sensitivity: 50,
  language: 'en-US',
  voicePersonality: 'professional',
};

const initialState = {
  // Call state machine: idle | ringing | active | classifying | result | forwarding
  callPhase: 'idle',
  currentCaller: null,
  dialogue: [],
  messages: [],          // conversation transcript
  currentClassification: null,
  currentAction: null,
  callStartTime: null,

  // History & stats
  callHistory: [],
  stats: { total: 0, spam: 0, genuine: 0, suspicious: 0, blocked: 0, forwarded: 0, avgRisk: 0, dailyStats: [] },

  // Settings
  settings: (() => {
    try {
      const saved = localStorage.getItem('spamshield_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    } catch { return defaultSettings; }
  })(),

  // Contacts
  contacts: { trusted: [], blocked: [] },
};

function reducer(state, action) {
  switch (action.type) {
    case 'START_RINGING':
      return {
        ...state,
        callPhase: 'ringing',
        currentCaller: action.caller,
        dialogue: action.dialogue || [],
        messages: [],
        currentClassification: null,
        currentAction: null,
        callStartTime: null,
      };
    case 'ACCEPT_CALL':
      return { ...state, callPhase: 'active', callStartTime: Date.now() };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] };
    case 'UPDATE_CLASSIFICATION':
      return {
        ...state,
        currentClassification: action.classification,
        currentAction: action.action,
      };
    case 'SET_PHASE':
      return { ...state, callPhase: action.phase };
    case 'END_CALL':
      return {
        ...state,
        callPhase: 'result',
        currentAction: action.action || state.currentAction,
        currentClassification: action.classification || state.currentClassification,
      };
    case 'RESET_CALL':
      return {
        ...state,
        callPhase: 'idle',
        currentCaller: null,
        dialogue: [],
        messages: [],
        currentClassification: null,
        currentAction: null,
        callStartTime: null,
      };
    case 'SET_HISTORY':
      return { ...state, callHistory: action.calls, stats: action.stats || state.stats };
    case 'SET_STATS':
      return { ...state, stats: action.stats };
    case 'SET_CONTACTS':
      return { ...state, contacts: action.contacts };
    case 'UPDATE_SETTINGS':
      const newSettings = { ...state.settings, ...action.settings };
      try { localStorage.setItem('spamshield_settings', JSON.stringify(newSettings)); } catch {}
      return { ...state, settings: newSettings };
    default:
      return state;
  }
}

export function CallProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <CallContext.Provider value={{ state, dispatch }}>
      {children}
    </CallContext.Provider>
  );
}

export function useCallStore() {
  const context = useContext(CallContext);
  if (!context) throw new Error('useCallStore must be used within CallProvider');
  return context;
}
