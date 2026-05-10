import { useState } from 'react';

const classBadge = {
  genuine: { bg: 'bg-teal-muted', text: 'text-teal-light', label: 'Genuine' },
  suspicious: { bg: 'bg-amber-muted', text: 'text-amber-light', label: 'Suspicious' },
  spam: { bg: 'bg-red-muted', text: 'text-red-light', label: 'Spam' },
};

const actionBadge = {
  terminate: { text: 'Terminated', dot: 'bg-red' },
  forward: { text: 'Forwarded', dot: 'bg-blue' },
  complete: { text: 'Completed', dot: 'bg-teal' },
};

export default function CallHistoryTable({ calls = [] }) {
  const [expanded, setExpanded] = useState(null);

  if (calls.length === 0) {
    return (
      <div className="card rounded-xl p-10 text-center">
        <svg className="w-10 h-10 mx-auto mb-3 text-text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
        </svg>
        <p className="text-text-secondary text-sm">No calls yet. Simulate your first call!</p>
      </div>
    );
  }

  const cols = 'grid-cols-[1fr_minmax(100px,140px)_minmax(80px,110px)_minmax(80px,110px)_minmax(80px,110px)]';

  return (
    <div className="card rounded-xl overflow-hidden">
      <div className={`grid ${cols} gap-4 px-6 py-3.5 border-b border-border text-[11px] font-semibold text-text-muted uppercase tracking-wider`}>
        <span>Caller</span>
        <span>Classification</span>
        <span>Risk</span>
        <span>Action</span>
        <span className="text-right">Time</span>
      </div>

      {calls.map((call) => {
        const cls = classBadge[call.classification] || classBadge.genuine;
        const act = actionBadge[call.action] || actionBadge.complete;
        const isOpen = expanded === call.id;
        const time = new Date(call.timestamp).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
        const date = new Date(call.timestamp).toLocaleDateString('en', { month: 'short', day: 'numeric' });

        return (
          <div key={call.id}>
            <button
              onClick={() => setExpanded(isOpen ? null : call.id)}
              className={`w-full grid ${cols} gap-4 px-6 py-3.5 items-center hover:bg-dark-700/50 transition-colors border-b border-border/50 cursor-pointer text-left`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">{call.callerName}</p>
                <p className="text-xs text-text-muted truncate">{call.callerNumber}</p>
              </div>
              <span className={`px-3 py-1.5 rounded-md text-[11px] font-semibold ${cls.bg} ${cls.text} text-center w-fit`}>
                {cls.label}
              </span>
              <div className="flex items-center gap-2">
                <div className="w-14 h-1.5 bg-dark-600 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal via-amber to-red" style={{ width: `${call.riskScore}%` }} />
                </div>
                <span className="text-xs text-text-secondary">{call.riskScore}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${act.dot}`} />
                <span className="text-xs text-text-secondary">{act.text}</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-text-secondary">{time}</p>
                <p className="text-[10px] text-text-muted">{date}</p>
              </div>
            </button>

            {isOpen && (
              <div className="px-6 py-5 bg-dark-900/50 border-b border-border/50 animate-slide-down">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {call.reasons?.length > 0 && (
                    <div>
                      <h5 className="text-xs font-semibold text-text-secondary mb-3">AI Analysis</h5>
                      <ul className="space-y-2">
                        {call.reasons.map((r, i) => (
                          <li key={i} className="text-xs text-text-primary/70 flex items-start gap-2">
                            <span className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              call.classification === 'spam' ? 'bg-red' : call.classification === 'suspicious' ? 'bg-amber' : 'bg-teal'
                            }`} />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {call.transcript && (
                    <div>
                      <h5 className="text-xs font-semibold text-text-secondary mb-3">Transcript</h5>
                      <div className="max-h-36 overflow-y-auto text-xs text-text-primary/60 whitespace-pre-line leading-relaxed bg-dark-800 border border-border rounded-lg p-3">
                        {call.transcript}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex gap-5 mt-4 text-xs text-text-muted">
                  <span>Confidence: <strong className="text-text-secondary">{call.confidence}%</strong></span>
                  <span>Duration: <strong className="text-text-secondary">{call.duration}s</strong></span>
                  {call.callerLabel && <span>Label: <strong className="text-text-secondary">{call.callerLabel}</strong></span>}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
