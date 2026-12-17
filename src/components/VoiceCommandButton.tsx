import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import Swal from 'sweetalert2';
import {
  sendVoiceCommand,
  voiceStorage,
  GeminiKeyRequiredError,
} from '../services/voiceService';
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

  const promptForGeminiKey = useCallback(async (errorNotice?: string): Promise<string | null> => {
    const isDark = theme === 'dark';
    const safeError = errorNotice
      ? errorNotice.replace(/[&<>"']/g, (ch) =>
          ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch)
        )
      : '';
    const noteHtml = safeError
      ? `<p style="font-size:12px;color:#f87171;margin:0 0 8px;">${safeError}</p>`
      : '';
    const result = await Swal.fire({
      title: 'Connect Gemini API Key',
      html: `${noteHtml}<p style="font-size:13px;opacity:0.85;margin:0 0 10px;">Enter your Google AI Studio Gemini API key (starts with <code>AIza...</code>) so the Voice Button can run MCP commands via Gemini.</p>`,
      input: 'password',
      inputValue: voiceStorage.getGeminiKey(),
      inputPlaceholder: 'AIza...',
      showCancelButton: true,
      confirmButtonText: 'Save & Run',
      cancelButtonText: 'Cancel',
      background: isDark ? '#0b1220' : '#ffffff',
      color: isDark ? '#f8fafc' : '#0f172a',
      confirmButtonColor: '#10b981',
      inputAttributes: {
        autocapitalize: 'off',
        autocomplete: 'off',
      },
    });

    if (result.isConfirmed && typeof result.value === 'string' && result.value.trim()) {
      voiceStorage.setGeminiKey(result.value.trim());
      return result.value.trim();
    }
    return null;
  }, [theme]);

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
        if (err instanceof GeminiKeyRequiredError) {
          const enteredKey = await promptForGeminiKey(err.message);
          if (enteredKey) {
            try {
              const retryRes = await sendVoiceCommand(cleaned, currentMonthYear);
              onNotify(retryRes.reply, 'success');
              speakReply(retryRes.reply);
              if (retryRes.dataChanged) {
                await onDataChanged(retryRes.categoriesChanged);
              }
              return;
            } catch (retryErr: any) {
              onNotify(retryErr?.message || 'Gemini voice command failed.', 'error');
              return;
            }
          } else {
            onNotify('Gemini API key is required for voice commands.', 'info');
            return;
          }
        }
        onNotify(err?.message || 'Could not execute voice command.', 'error');
      } finally {
        setStatus('idle');
        setLiveTranscript('');
        transcriptRef.current = '';
      }
    },
    [currentMonthYear, onDataChanged, onNotify, promptForGeminiKey]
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

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    void promptForGeminiKey();
  };

  return (
    <div className={`voice-fab-wrapper ${theme}`}>
      {(status === 'listening' || status === 'processing') && (
        <div className="voice-live-pill" role="status" aria-live="polite">
          <span className={`voice-live-dot ${status}`} />
          <span className="voice-live-text">
            {status === 'processing'
              ? liveTranscript
                ? `Gemini MCP: "${liveTranscript}"`
                : 'Executing via Gemini MCP...'
              : liveTranscript || 'Listening... speak your command'}
          </span>
        </div>
      )}

      <button
        type="button"
        className={`voice-fab-btn ${status}`}
        onClick={handleVoiceToggle}
        onContextMenu={handleContextMenu}
        disabled={status === 'processing'}
        title={
          status === 'listening'
            ? 'Tap to stop & send command'
            : status === 'processing'
            ? 'Executing via Gemini MCP...'
            : 'Voice Control (Gemini + MCP) — Right-click to change Gemini API key'
        }
        aria-label="Voice Control via Gemini MCP"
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
