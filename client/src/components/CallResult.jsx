import { useCallStore } from '../store/callStore';
import { useCallSimulation } from '../hooks/useCallSimulation';

/* ── SVG Icons ──────────────────────────────────────────────────── */
const IconShieldCheck = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>
  </svg>
);

const IconShieldX = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
  </svg>
);

const IconAlertTriangle = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const IconArrowLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);

const classConfig = {
  genuine: { color: 'text-teal-light', bg: 'bg-teal-muted', border: 'border-teal/20', Icon: IconShieldCheck, label: 'Genuine Call', barColor: 'bg-teal' },
  suspicious: { color: 'text-amber-light', bg: 'bg-amber-muted', border: 'border-amber/20', Icon: IconAlertTriangle, label: 'Suspicious Call', barColor: 'bg-amber' },
  spam: { color: 'text-red-light', bg: 'bg-red-muted', border: 'border-red/20', Icon: IconShieldX, label: 'Spam / Fraud', barColor: 'bg-red' },
};

const actionLabels = {
  terminate: { text: 'Call Terminated by AI', dot: 'bg-red' },
  forward: { text: 'Call Forwarded to User', dot: 'bg-blue' },
  complete: { text: 'Call Completed', dot: 'bg-teal' },
};

export default function CallResult() {
  const { state } = useCallStore();
  const { resetCall } = useCallSimulation();
  const { callPhase, currentCaller, messages, currentClassification, currentAction, callStartTime } = state;

  if (callPhase !== 'result') return null;

  const cls = currentClassification?.classification || 'genuine';
  const config = classConfig[cls] || classConfig.genuine;
  const actionInfo = actionLabels[currentAction] || actionLabels.complete;
  const duration = callStartTime ? Math.round((Date.now() - callStartTime) / 1000) : 0;
  const confidence = currentClassification?.confidence || 0;
  const riskScore = currentClassification?.riskScore || 0;
  const ResultIcon = config.Icon;

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{ background: '#0b0e13' }}>

      <div className="flex-1 w-full flex justify-center overflow-y-auto relative z-10">
        <div className="w-full max-w-2xl px-6 lg:px-10 py-8 space-y-5">

        {/* Header result */}
        <div className="text-center animate-slide-down pt-4">
          <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${config.bg} flex items-center justify-center`}>
            <ResultIcon className={`w-8 h-8 ${config.color}`} />
          </div>
          <h2 className={`text-2xl lg:text-3xl font-bold ${config.color}`}>{config.label}</h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className={`w-1.5 h-1.5 rounded-full ${actionInfo.dot}`} />
            <p className="text-text-secondary text-sm">{actionInfo.text}</p>
          </div>
        </div>

        {/* Caller info card */}
        <div className={`card rounded-xl p-5 ${config.border} border animate-slide-up`}>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-12 h-12 rounded-full bg-dark-700 border border-dark-500 flex items-center justify-center text-lg font-bold text-text-primary">
              {(currentCaller?.name || 'U')[0]}
            </div>
            <div>
              <h3 className="font-semibold text-text-primary text-base">{currentCaller?.name}</h3>
              <p className="text-xs text-text-muted">{currentCaller?.number}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-[11px] text-text-muted uppercase tracking-wider">Duration</p>
              <p className="text-lg font-mono text-text-secondary">
                {Math.floor(duration / 60)}:{String(duration % 60).padStart(2, '0')}
              </p>
            </div>
          </div>

          {/* Score bars */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-text-secondary">Confidence Score</span>
                <span className={`text-xs font-bold ${config.color}`}>{confidence}%</span>
              </div>
              <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${config.barColor} transition-all duration-1000 ease-out`}
                  style={{ width: `${confidence}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-xs text-text-secondary">Risk Score</span>
                <span className="text-xs font-bold text-red-light">{riskScore}%</span>
              </div>
              <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal via-amber to-red transition-all duration-1000 ease-out"
                  style={{ width: `${riskScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* AI Reasoning */}
        {currentClassification?.reasons?.length > 0 && (
          <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.08s' }}>
            <h4 className="text-sm font-semibold text-text-primary mb-3">AI Analysis</h4>
            <ul className="space-y-2">
              {currentClassification.reasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                  <span className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    cls === 'spam' ? 'bg-red' : cls === 'suspicious' ? 'bg-amber' : 'bg-teal'
                  }`} />
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Transcript */}
        {messages.length > 0 && (
          <div className="card rounded-xl p-5 animate-slide-up" style={{ animationDelay: '0.15s' }}>
            <h4 className="text-sm font-semibold text-text-primary mb-3">Full Transcript</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {messages.map((msg, i) => (
                <div key={i} className="text-sm">
                  <span className={`font-semibold ${
                    msg.role === 'assistant' ? 'text-blue-light' :
                    msg.role === 'user' ? 'text-teal-light' :
                    'text-text-secondary'
                  }`}>
                    {msg.role === 'assistant' ? 'AI: ' : msg.role === 'user' ? 'You: ' : 'Caller: '}
                  </span>
                  <span className="text-text-primary/75">{msg.text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Back button */}
        <div className="pb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <button
            onClick={resetCall}
            className="w-full py-3.5 rounded-xl bg-accent text-white font-semibold text-sm transition-colors hover:bg-accent-light cursor-pointer flex items-center justify-center gap-2"
          >
            <IconArrowLeft />
            Back to Dashboard
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
