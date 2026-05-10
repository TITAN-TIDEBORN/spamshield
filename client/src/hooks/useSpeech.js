import { useCallback, useRef, useEffect } from 'react';

export function useSpeech() {
  const synthRef = useRef(window.speechSynthesis);
  const recognitionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      synthRef.current?.cancel();
    };
  }, []);

  const speak = useCallback((text, lang = 'en-US', personality = 'professional') => {
    return new Promise((resolve) => {
      const synth = synthRef.current;
      if (!synth) { resolve(); return; }
      synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = personality === 'calm' ? 0.85 : personality === 'energetic' ? 1.1 : 0.95;
      utter.pitch = personality === 'calm' ? 0.9 : personality === 'energetic' ? 1.15 : 1.0;
      utter.volume = 0.8;

      // Try to find a good voice
      const voices = synth.getVoices();
      const langPrefix = lang.split('-')[0];
      const preferred = voices.find(v => v.lang.startsWith(langPrefix) && v.name.includes('Google'));
      const fallback = voices.find(v => v.lang.startsWith(langPrefix));
      if (preferred) utter.voice = preferred;
      else if (fallback) utter.voice = fallback;

      utter.onend = resolve;
      utter.onerror = resolve;
      synth.speak(utter);
    });
  }, []);

  const stopSpeaking = useCallback(() => {
    synthRef.current?.cancel();
  }, []);

  const startListening = useCallback((lang = 'en-US', onResult, onEnd) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported');
      onEnd?.();
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (last.isFinal) {
        onResult?.(last[0].transcript);
      }
    };

    recognition.onend = () => onEnd?.();
    recognition.onerror = () => onEnd?.();

    recognition.start();
    recognitionRef.current = recognition;
    return recognition;
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
  }, []);

  return { speak, stopSpeaking, startListening, stopListening };
}
