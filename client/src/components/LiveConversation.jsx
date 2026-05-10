import { useEffect, useRef, useState } from 'react';
import { useCallStore } from '../store/callStore';
import { useCallSimulation } from '../hooks/useCallSimulation';
import { useSpeech } from '../hooks/useSpeech';
import AudioWave from './AudioWave';

const classColors = {
  genuine: { bg: 'bg-teal-muted', text: 'text-teal-light', border: 'border-teal/20', dot: 'bg-teal', glow: '#2ECDA7' },
  suspicious: { bg: 'bg-amber-muted', text: 'text-amber-light', border: 'border-amber/20', dot: 'bg-amber', glow: '#E5A63B' },
  spam: { bg: 'bg-red-muted', text: 'text-red-light', border: 'border-red/20', dot: 'bg-red', glow: '#DC4A4A' },
};

const IconPhoneOff = () => (
  <svg className="w-5 h-5 text-white rotate-[135deg]" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 00-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
  </svg>
);

const IconMic = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
  </svg>
);

const IconStop = () => (
  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
);

const IconSend = () => (
  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

export default function LiveConversation() {
  const { state, dispatch } = useCallStore();
  const { endCall, sendUserMessage } = useCallSimulation();
  const { startListening, stopListening } = useSpeech();
  const { callPhase, currentCaller, messages, currentClassification, callStartTime } = state;
  const scrollRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [textInput, setTextInput] = useState('');

  useEffect(() => {
    if (callPhase !== 'active' && callPhase !== 'forwarding') return;
    const interval = setInterval(() => {
      if (callStartTime) setElapsed(Math.floor((Date.now() - callStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [callPhase, callStartTime]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (callPhase !== 'active') { setIsListening(false); stopListening(); }
  }, [callPhase, stopListening]);

  if (callPhase !== 'active' && callPhase !== 'forwarding') return null;

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const cls = currentClassification?.classification || 'genuine';
  const colors = classColors[cls] || classColors.genuine;
  const lastMsgRole = messages.length > 0 ? messages[messages.length - 1].role : null;

  const toggleMic = () => {
    if (isListening) {
      stopListening(); setIsListening(false);
    } else {
      setIsListening(true);
      startListening(state.settings?.language || 'en-US',
        (transcript) => { setIsListening(false); if (transcript.trim()) sendUserMessage(transcript.trim()); },
        () => { setIsListening(false); }
      );
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim()) { sendUserMessage(textInput.trim()); setTextInput(''); }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: '#0b0e13' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-border animate-slide-down relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-dark-700 border border-dark-500 flex items-center justify-center text-sm font-bold text-text-primary">
            {(currentCaller?.name || 'U')[0]}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">{currentCaller?.name}</h3>
            <p className="text-xs text-text-muted">{currentCaller?.number}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-secondary font-mono bg-dark-800 border border-border px-3 py-1 rounded-md">{formatTime(elapsed)}</span>
          <button onClick={endCall}
            className="w-10 h-10 rounded-full bg-red flex items-center justify-center hover:bg-red-light transition-colors cursor-pointer">
            <IconPhoneOff />
          </button>
        </div>
      </div>

      {/* Classification indicator */}
      <div className="w-full px-6 lg:px-12 pt-3 relative z-10">
        {currentClassification && (
          <div className={`px-4 py-2.5 rounded-lg ${colors.bg} border ${colors.border} flex items-center justify-between animate-fade-in`}>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${colors.dot} animate-pulse-dot`} />
              <span className={`text-xs font-semibold uppercase tracking-wider ${colors.text}`}>
                {currentClassification.classification}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-text-secondary">Risk: {currentClassification.riskScore}%</span>
              <span className={`text-xs font-bold ${colors.text}`}>{currentClassification.confidence}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Audio wave */}
      <div className="flex justify-center py-3 relative z-10">
        <AudioWave active={true} color={colors.glow} />
      </div>

      {/* Transcript */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto pb-4 relative z-10">
        <div className="w-full px-6 lg:px-12 space-y-2.5">
          {messages.map((msg, i) => (
            <div key={i}
              className={`flex ${msg.role === 'assistant' || msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
              style={{ animationDelay: `${i * 0.03}s` }}>
              <div className={`max-w-[75%] lg:max-w-[60%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                msg.role === 'assistant'
                  ? 'bg-blue-muted text-blue-light rounded-br-sm'
                  : msg.role === 'user'
                    ? 'bg-teal-muted text-teal-light rounded-br-sm'
                    : 'bg-dark-700 text-text-primary rounded-bl-sm'
              }`}>
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-1 opacity-60">
                  {msg.role === 'assistant' ? 'AI Assistant' : msg.role === 'user' ? 'You' : 'Caller'}
                </p>
                {msg.text}
              </div>
            </div>
          ))}

          {lastMsgRole === 'caller' && (
            <div className="flex justify-end animate-fade-in">
              <div className="px-4 py-3 rounded-xl bg-blue-muted rounded-br-sm">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-blue-light typing-dot" />
                  <div className="w-2 h-2 rounded-full bg-blue-light typing-dot" />
                  <div className="w-2 h-2 rounded-full bg-blue-light typing-dot" />
                </div>
              </div>
            </div>
          )}

          {isListening && (
            <div className="flex justify-end animate-fade-in">
              <div className="px-4 py-2.5 rounded-xl bg-teal-muted border border-teal/15 rounded-br-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teal animate-pulse-dot" />
                <span className="text-xs text-teal font-medium">Listening...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input bar */}
      {callPhase === 'active' && (
        <div className="border-t border-border bg-dark-900 relative z-10">
          <div className="w-full px-6 lg:px-12 py-3">
            <form onSubmit={handleTextSubmit} className="flex items-center gap-3">
              <button type="button" onClick={toggleMic}
                className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isListening ? 'bg-red text-white' : 'bg-dark-700 border border-border text-text-secondary hover:text-text-primary hover:bg-dark-600'
                }`} title={isListening ? 'Stop' : 'Speak'}>
                {isListening ? <IconStop /> : <IconMic />}
              </button>
              <input type="text" placeholder="Type a message..." value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-dark-700 border border-border rounded-lg text-sm text-text-primary placeholder-text-muted outline-none focus:border-dark-400 transition-colors" />
              <button type="submit"
                className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent flex items-center justify-center transition-colors cursor-pointer hover:bg-accent-light">
                <IconSend />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Forwarding overlay */}
      {callPhase === 'forwarding' && (
        <div className="absolute inset-0 bg-dark-950/90 backdrop-blur-sm flex flex-col items-center justify-center z-20 animate-fade-in">
          <div className="w-14 h-14 rounded-full border-3 border-dark-500 border-t-teal animate-spin mb-5" />
          <h3 className="text-lg font-bold text-teal-light mb-1">Forwarding Call</h3>
          <p className="text-text-secondary text-sm">Connecting you to the caller...</p>
        </div>
      )}
    </div>
  );
}
