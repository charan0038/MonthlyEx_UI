import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { sendVoiceCommand } from '../services/voiceService';
import './VoiceCommandButton.css';

interface VoiceCommandButtonProps {
  currentMonthYear: string;
  theme: 'dark' | 'light';
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
  onDataChanged: (categoriesChanged?: boolean) => Promise<void> | void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionInstance) | null {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function speakReply(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/[*_`#]/g, '').replace(/₹/g, 'rupees ');
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-IN';
    utterance.rate = 1.04;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported environments
  }
}

export const VoiceCommandButton: React.FC<VoiceCommandButtonProps> = ({
  currentMonthYear,
  theme,
  onNotify,
  onDataChanged,
}) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing'>('idle');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const transcriptRef = useRef<string>('');

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const executeSpokenCommand = useCallback(
    async (spokenText: string) => {
      const cleaned = spokenText.trim();
      if (!cleaned) {
        setStatus('idle');
        setLiveTranscript('');
        return;
      }

      setStatus('processing');
      setLiveTranscript(cleaned);

      try {
        const res = await sendVoiceCommand(cleaned, currentMonthYear);
        onNotify(res.reply, 'success');
        speakReply(res.reply);
        if (res.dataChanged) {
          await onDataChanged(res.categoriesChanged);
        }
      } catch (err: any) {
        onNotify(err?.message || 'Could not execute voice command.', 'error');
      } finally {
        setStatus('idle');
        setLiveTranscript('');
        transcriptRef.current = '';
      }
    },
    [currentMonthYear, onDataChanged, onNotify]
  );

  const handleVoiceToggle = () => {
    if (status === 'processing') return;

    if (status === 'listening') {
      try {
        recognitionRef.current?.stop();
      } catch {
        setStatus('idle');
      }
      return;
    }

    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      onNotify('Voice recognition is not supported in this browser. Please use Chrome or Edge.', 'error');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      transcriptRef.current = '';
      setLiveTranscript('');
      setStatus('listening');

      recognition.onresult = (event: any) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        transcriptRef.current = combined.trim();
        setLiveTranscript(transcriptRef.current);
      };

      recognition.onerror = (event: any) => {
        if (event?.error === 'not-allowed') {
          onNotify('Microphone permission denied. Please allow mic access in your browser.', 'error');
        } else if (event?.error !== 'aborted' && event?.error !== 'no-speech') {
          onNotify(`Voice error: ${event.error}`, 'error');
        }
        setStatus('idle');
        setLiveTranscript('');
      };

      recognition.onend = () => {
        const finalSpoken = transcriptRef.current;
        if (finalSpoken) {
          void executeSpokenCommand(finalSpoken);
        } else {
          setStatus('idle');
          setLiveTranscript('');
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setStatus('idle');
      onNotify(err?.message || 'Unable to start microphone.', 'error');
    }
  };

  return (
    <div className={`voice-fab-wrapper ${theme}`}>
      {(status === 'listening' || status === 'processing') && (
        <div className="voice-live-pill" role="status" aria-live="polite">
          <span className={`voice-live-dot ${status}`} />
          <span className="voice-live-text">
            {status === 'processing'
              ? liveTranscript
                ? `MCP: "${liveTranscript}"`
                : 'Executing MCP command...'
              : liveTranscript || 'Listening... speak your command'}
          </span>
        </div>
      )}

      <button
        type="button"
        className={`voice-fab-btn ${status}`}
        onClick={handleVoiceToggle}
        disabled={status === 'processing'}
        title={
          status === 'listening'
            ? 'Tap to stop & send command'
            : status === 'processing'
            ? 'Executing MCP command...'
            : 'Voice Control (MCP)'
        }
        aria-label="Voice Control"
      >
        {status === 'listening' && <span className="voice-pulse-ring" />}
        {status === 'processing' ? (
          <Loader2 size={24} className="voice-spin-icon" />
        ) : status === 'listening' ? (
          <Square size={20} fill="currentColor" />
        ) : (
          <Mic size={24} strokeWidth={2.2} />
        )}
      </button>
    </div>
  );
};
