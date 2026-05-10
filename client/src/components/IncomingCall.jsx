import { useEffect } from 'react';
import { useCallStore } from '../store/callStore';
import { useCallSimulation } from '../hooks/useCallSimulation';

const IconPhoneCall = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56a.977.977 0 00-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/>
  </svg>
);

export default function IncomingCall() {
  const { state } = useCallStore();
  const { acceptCall, rejectCall } = useCallSimulation();
  const { currentCaller, settings, callPhase } = state;

  // Auto-attend
  useEffect(() => {
    if (callPhase === 'ringing' && settings.autoAttend) {
      const timer = setTimeout(() => acceptCall(), 2500);
      return () => clearTimeout(timer);
    }
  }, [callPhase, settings.autoAttend, acceptCall]);

  if (callPhase !== 'ringing' || !currentCaller) return null;

  const initials = (currentCaller.name || 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: 'linear-gradient(180deg, #0b0e13 0%, #111827 50%, #0f1419 100%)' }}>

      {/* Subtle background accent */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      {/* Pulse rings — subtle */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] rounded-full border border-dark-500/40 animate-pulse-ring" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[250px] rounded-full border border-dark-500/25 animate-pulse-ring" style={{ animationDelay: '0.6s' }} />
      </div>

      {/* Caller info */}
      <div className="relative z-10 flex flex-col items-center animate-slide-down">
        {/* Avatar */}
        <div className="relative mb-8">
          <div className="w-28 h-28 lg:w-32 lg:h-32 rounded-full bg-dark-700 border-2 border-dark-500 flex items-center justify-center text-2xl lg:text-3xl font-bold text-text-primary shadow-xl">
            {initials}
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-amber flex items-center justify-center shadow-lg">
            <IconPhoneCall className="w-4 h-4 text-dark-950 animate-ring" />
          </div>
        </div>

        {/* Name & Number */}
        <h2 className="text-2xl lg:text-3xl font-bold text-text-primary mb-1.5">{currentCaller.name}</h2>
        <p className="text-text-secondary text-sm mb-2">{currentCaller.number}</p>
        {currentCaller.label && (
          <span className="px-3 py-1 rounded-md text-xs font-medium bg-amber-muted text-amber-light mt-1">
            {currentCaller.label}
          </span>
        )}

        <p className="text-text-muted text-sm mt-8 animate-fade-in">
          {settings.autoAttend ? 'AI auto-answering...' : 'Incoming call...'}
        </p>
      </div>

      {/* Action buttons */}
      {!settings.autoAttend && (
        <div className="relative z-10 flex items-center gap-16 mt-14 animate-slide-up">
          {/* Reject */}
          <button onClick={rejectCall} className="group flex flex-col items-center gap-3 cursor-pointer">
            <div className="w-16 h-16 lg:w-18 lg:h-18 rounded-full bg-red flex items-center justify-center transition-all duration-200 hover:scale-105 hover:bg-red-light shadow-lg">
              <IconPhoneCall className="w-7 h-7 text-white rotate-[135deg]" />
            </div>
            <span className="text-xs text-text-muted font-medium">Decline</span>
          </button>

          {/* Accept */}
          <button onClick={acceptCall} className="group flex flex-col items-center gap-3 cursor-pointer">
            <div className="w-16 h-16 lg:w-18 lg:h-18 rounded-full bg-teal flex items-center justify-center transition-all duration-200 hover:scale-105 hover:bg-teal-light shadow-lg">
              <IconPhoneCall className="w-7 h-7 text-white" />
            </div>
            <span className="text-xs text-text-muted font-medium">Accept</span>
          </button>
        </div>
      )}
    </div>
  );
}
