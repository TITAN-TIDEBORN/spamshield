import { useCallback, useRef, useEffect } from 'react';
import { api } from '../services/api';
import { useCallStore } from '../store/callStore';
import { useSpeech } from './useSpeech';

export function useCallSimulation() {
  const { state, dispatch } = useCallStore();
  const { speak, stopSpeaking } = useSpeech();
  const dialogueIndexRef = useRef(0);
  const timerRef = useRef(null);
  const isActiveRef = useRef(false);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      isActiveRef.current = false;
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const simulateCall = useCallback(async (type) => {
    try {
      const { caller, dialogue } = await api.simulateCall(type);
      dispatch({ type: 'START_RINGING', caller, dialogue });
      dialogueIndexRef.current = 0;
    } catch (err) {
      console.error('Failed to simulate call:', err);
    }
  }, [dispatch]);

  const acceptCall = useCallback(() => {
    dispatch({ type: 'ACCEPT_CALL' });
    isActiveRef.current = true;
    // start dialogue after a short delay
    timerRef.current = setTimeout(() => advanceDialogue(), 1500);
  }, [dispatch]);

  const rejectCall = useCallback(() => {
    dispatch({ type: 'RESET_CALL' });
    stopSpeaking();
    isActiveRef.current = false;
  }, [dispatch, stopSpeaking]);

  const advanceDialogue = useCallback(async () => {
    if (!isActiveRef.current) return;

    const { dialogue, messages, settings } = getLatestState();
    const idx = dialogueIndexRef.current;

    if (idx >= dialogue.length) {
      // Dialogue exhausted - end call
      await finalizeCall(messages, settings);
      return;
    }

    // Caller speaks
    const callerMsg = { role: 'caller', text: dialogue[idx].text, time: Date.now() };
    dispatch({ type: 'ADD_MESSAGE', message: callerMsg });

    // Speak the caller's message
    const lang = getLatestState().currentCaller?.language === 'hi' ? 'hi-IN' : 'en-US';
    await speak(callerMsg.text, lang);

    if (!isActiveRef.current) return;

    const allMessages = [...messages, callerMsg];

    // Get AI response
    try {
      const result = await api.getAIResponse(allMessages, getLatestState().settings.sensitivity);
      if (!isActiveRef.current) return;

      dispatch({
        type: 'UPDATE_CLASSIFICATION',
        classification: result.classification,
        action: result.action,
      });

      // AI responds
      const aiMsg = { role: 'assistant', text: result.response, time: Date.now() };
      dispatch({ type: 'ADD_MESSAGE', message: aiMsg });
      await speak(aiMsg.text, 'en-US', getLatestState().settings.voicePersonality);

      if (!isActiveRef.current) return;

      // Check action
      if (result.action === 'terminate') {
        dispatch({ type: 'END_CALL', action: 'terminate', classification: result.classification });
        isActiveRef.current = false;
        await logCallToServer([...allMessages, aiMsg], result.classification, 'terminate');
        return;
      }
      if (result.action === 'forward') {
        dispatch({ type: 'SET_PHASE', phase: 'forwarding' });
        isActiveRef.current = false;
        timerRef.current = setTimeout(async () => {
          dispatch({ type: 'END_CALL', action: 'forward', classification: result.classification });
          await logCallToServer([...allMessages, aiMsg], result.classification, 'forward');
        }, 3000);
        return;
      }

      // Continue conversation
      dialogueIndexRef.current = idx + 1;
      timerRef.current = setTimeout(() => advanceDialogue(), 2000);

    } catch (err) {
      console.error('AI response error:', err);
      // Fallback
      const fallbackMsg = { role: 'assistant', text: 'I apologize, could you repeat that?', time: Date.now() };
      dispatch({ type: 'ADD_MESSAGE', message: fallbackMsg });
      dialogueIndexRef.current = idx + 1;
      timerRef.current = setTimeout(() => advanceDialogue(), 2500);
    }
  }, [dispatch, speak]);

  // Send user message (from mic or text input) - injected into the conversation as the "caller"
  const sendUserMessage = useCallback(async (text) => {
    if (!isActiveRef.current) return;

    // Add the user's spoken/typed message to the transcript
    const userMsg = { role: 'user', text, time: Date.now() };
    dispatch({ type: 'ADD_MESSAGE', message: userMsg });

    const { messages, settings } = getLatestState();
    const allMessages = [...messages, userMsg];

    // Classify the full conversation including what user said (as if it were from caller)
    // This lets the AI analyze user input too
    try {
      const callerStyleMessages = allMessages.map(m =>
        m.role === 'user' ? { ...m, role: 'caller' } : m
      );

      const result = await api.getAIResponse(callerStyleMessages, settings.sensitivity);
      if (!isActiveRef.current) return;

      dispatch({
        type: 'UPDATE_CLASSIFICATION',
        classification: result.classification,
        action: result.action,
      });

      // AI responds to user
      const aiMsg = { role: 'assistant', text: result.response, time: Date.now() };
      dispatch({ type: 'ADD_MESSAGE', message: aiMsg });
      await speak(aiMsg.text, 'en-US', getLatestState().settings.voicePersonality);

    } catch (err) {
      console.error('AI response error:', err);
      const fallbackMsg = { role: 'assistant', text: 'I didn\'t catch that. Could you say it again?', time: Date.now() };
      dispatch({ type: 'ADD_MESSAGE', message: fallbackMsg });
    }
  }, [dispatch, speak]);

  const finalizeCall = useCallback(async (messages, settings) => {
    try {
      const classification = await api.classify(messages, settings.sensitivity);
      dispatch({ type: 'END_CALL', action: 'complete', classification });
      isActiveRef.current = false;
      await logCallToServer(messages, classification, 'complete');
    } catch {
      dispatch({ type: 'END_CALL', action: 'complete', classification: { classification: 'genuine', confidence: 50, riskScore: 0, reasons: [] } });
      isActiveRef.current = false;
    }
  }, [dispatch]);

  const logCallToServer = useCallback(async (messages, classification, action) => {
    const { currentCaller, callStartTime } = getLatestState();
    try {
      await api.logCall({
        callerName: currentCaller?.name || 'Unknown',
        callerNumber: currentCaller?.number || 'Unknown',
        callerLabel: currentCaller?.label || '',
        classification: classification?.classification || 'unknown',
        confidence: classification?.confidence || 0,
        riskScore: classification?.riskScore || 0,
        reasons: classification?.reasons || [],
        action,
        duration: callStartTime ? Math.round((Date.now() - callStartTime) / 1000) : 0,
        transcript: messages.map(m => `${m.role}: ${m.text}`).join('\n'),
        messages,
        language: currentCaller?.language || 'en',
      });
    } catch (err) {
      console.error('Failed to log call:', err);
    }
  }, []);

  const endCall = useCallback(() => {
    isActiveRef.current = false;
    clearTimeout(timerRef.current);
    stopSpeaking();
    const { messages, settings } = getLatestState();
    finalizeCall(messages, settings);
  }, [stopSpeaking, finalizeCall]);

  const resetCall = useCallback(() => {
    isActiveRef.current = false;
    clearTimeout(timerRef.current);
    stopSpeaking();
    dispatch({ type: 'RESET_CALL' });
  }, [dispatch, stopSpeaking]);

  // Helper to get latest state from store - we use a ref trick
  const stateRef = useRef(state);
  stateRef.current = state;
  const getLatestState = () => stateRef.current;

  return {
    simulateCall,
    acceptCall,
    rejectCall,
    endCall,
    resetCall,
    sendUserMessage,
  };
}
