import { useState } from 'react';
import { useSpeech } from '../hooks/useSpeech';
import { api } from '../services/api';

const IconMic = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
);

const IconStop = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
);

const IconSend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

export default function ManualSpamDetect() {
  const { startListening, stopListening, speak } = useSpeech();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [textInput, setTextInput] = useState('');

  const toggleMic = () => {
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      setResult(null);
      startListening('en-US',
        (text) => { setIsListening(false); setTranscript(text); analyzeText(text); },
        () => setIsListening(false)
      );
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim()) {
      setTranscript(textInput.trim());
      analyzeText(textInput.trim());
      setTextInput('');
    }
  };

  const analyzeText = async (text) => {
    setAnalyzing(true);
    setResult(null);
    try {
      const messages = [{ role: 'caller', text, time: Date.now() }];
      const classification = await api.classify(messages, 50);
      setResult(classification);
      const label = classification.classification === 'spam' ? 'spam detected'
        : classification.classification === 'suspicious' ? 'suspicious content' : 'appears genuine';
      speak(`Analysis complete. ${label} with ${classification.confidence}% confidence.`);
    } catch (err) {
      console.error('Analysis failed:', err);
      setResult({ classification: 'unknown', confidence: 0, riskScore: 0, reasons: ['Analysis failed'] });
    }
    setAnalyzing(false);
  };

  const reset = () => { setTranscript(''); setResult(null); setAnalyzing(false); };

  const classColors = {
    spam: { bg: 'bg-red-muted', border: 'border-red/20', text: 'text-red-light', label: 'Spam' },
    suspicious: { bg: 'bg-amber-muted', border: 'border-amber/20', text: 'text-amber-light', label: 'Suspicious' },
    genuine: { bg: 'bg-teal-muted', border: 'border-teal/20', text: 'text-teal-light', label: 'Genuine' },
    unknown: { bg: 'bg-dark-700', border: 'border-border', text: 'text-text-muted', label: 'Unknown' },
  };

  return (
    <div className="card rounded-xl p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Manual Spam Check</h3>
          <p className="text-xs text-text-muted mt-0.5">Speak or type to instantly check for spam</p>
        </div>
        {result && (
          <button onClick={reset} className="text-xs text-text-muted hover:text-accent cursor-pointer transition-colors">
            Clear
          </button>
        )}
      </div>

      {/* Input area */}
      <form onSubmit={handleTextSubmit} className="flex items-center gap-3 mb-4">
        <button type="button" onClick={toggleMic}
          className={`flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
            isListening
              ? 'bg-red text-white'
              : 'bg-accent hover:bg-accent-light text-white'
          }`}>
          {isListening ? <IconStop /> : <IconMic />}
        </button>
        <input type="text"
          placeholder={isListening ? 'Listening...' : 'Type a message to analyze...'}
          value={isListening ? '' : textInput}
          onChange={(e) => setTextInput(e.target.value)}
          disabled={isListening}
          className="flex-1 h-11 px-4 bg-dark-700 border border-border rounded-lg text-sm text-text-primary placeholder-text-muted outline-none focus:border-dark-400 transition-colors disabled:opacity-50" />
        <button type="submit" disabled={isListening || !textInput.trim()}
          className="flex-shrink-0 h-11 px-5 rounded-lg bg-accent text-white text-sm font-semibold transition-colors cursor-pointer hover:bg-accent-light disabled:opacity-30 disabled:cursor-not-allowed">
          Analyze
        </button>
      </form>

      {/* Listening indicator */}
      {isListening && (
        <div className="flex items-center justify-center gap-2 py-3 animate-fade-in">
          <div className="flex items-center gap-1">
            {[0,1,2,3,4].map(i => (
              <div key={i} className="w-1 bg-accent rounded-full wave-bar" style={{ minHeight: '4px' }} />
            ))}
          </div>
          <span className="text-xs text-accent font-medium ml-2">Speak now...</span>
        </div>
      )}

      {/* Analyzing spinner */}
      {analyzing && (
        <div className="flex items-center justify-center gap-3 py-4 animate-fade-in">
          <div className="w-4 h-4 rounded-full border-2 border-dark-400 border-t-accent animate-spin" />
          <span className="text-sm text-text-secondary">Analyzing...</span>
        </div>
      )}

      {/* Transcript */}
      {transcript && !analyzing && (
        <div className="bg-dark-700 border border-border rounded-lg p-4 mb-4 animate-slide-up">
          <p className="text-[11px] text-text-muted mb-1 font-semibold uppercase tracking-wider">Input</p>
          <p className="text-sm text-text-primary">{transcript}</p>
        </div>
      )}

      {/* Result */}
      {result && !analyzing && (() => {
        const c = classColors[result.classification] || classColors.unknown;
        return (
          <div className={`rounded-lg p-5 ${c.bg} border ${c.border} animate-slide-up`}>
            <div className="flex items-center justify-between mb-3">
              <span className={`text-sm font-bold uppercase tracking-wider ${c.text}`}>
                {c.label}
              </span>
              <span className={`text-lg font-bold ${c.text}`}>{result.confidence}%</span>
            </div>
            <div className="h-2 bg-dark-800 rounded-full overflow-hidden mb-3">
              <div className="h-full rounded-full bg-gradient-to-r from-teal via-amber to-red transition-all duration-700"
                style={{ width: `${result.riskScore}%` }} />
            </div>
            <p className="text-xs text-text-muted">Risk Score: {result.riskScore}%</p>
            {result.reasons?.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {result.reasons.map((r, i) => (
                  <li key={i} className="text-xs text-text-secondary flex items-start gap-1.5">
                    <span className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      result.classification === 'spam' ? 'bg-red' : result.classification === 'suspicious' ? 'bg-amber' : 'bg-teal'
                    }`} />
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })()}
    </div>
  );
}
