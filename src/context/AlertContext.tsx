import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { AlertContext, type AlertKind, type AlertPrefs } from './alertContextStore';
import { createInitialAlertPolicyState, evaluateAlertPolicy, type AlertPolicyState } from '../../shared/alertPolicy';

interface ActiveToast {
  id: number;
  kind: AlertKind;
  message: string;
}

const ALERT_PREFS_KEY = 'mt_alert_prefs_v1';

function readInitialPrefs(): AlertPrefs {
  try {
    const raw = localStorage.getItem(ALERT_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AlertPrefs>;
      return {
        soundEnabled: parsed.soundEnabled === true,
        voiceEnabled: parsed.voiceEnabled === true,
        volume:
          typeof parsed.volume === 'number' && parsed.volume >= 0.1 && parsed.volume <= 1
            ? parsed.volume
            : 0.4,
      };
    }
  } catch {
    // ignore
  }
  return { soundEnabled: false, voiceEnabled: false, volume: 0.4 };
}

function playBuzzerTone(kind: AlertKind, volume: number): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'error' || kind === 'warning' ? 'triangle' : 'sine';
    osc.frequency.value = kind === 'success' ? 660 : kind === 'error' ? 320 : kind === 'warning' ? 440 : 520;
    gain.gain.value = Math.min(1, Math.max(0.05, volume * 0.2));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
    window.setTimeout(() => void ctx.close().catch(() => {}), 300);
  } catch {
    // Audio playback may be blocked by browser policy
  }
}

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { speechLocale } = useLanguage();
  const [prefs, setPrefs] = useState<AlertPrefs>(readInitialPrefs);
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const policyRef = useRef<AlertPolicyState>(createInitialAlertPolicyState());

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(current => (current?.id === toast.id ? null : current));
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const savePrefs = (next: AlertPrefs) => {
    setPrefs(next);
    try {
      localStorage.setItem(ALERT_PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const triggerAlert = useCallback(
    (kind: AlertKind, message: string) => {
      const decision = evaluateAlertPolicy(policyRef.current, {
        kind,
        message,
        nowMs: Date.now(),
      });
      policyRef.current = decision.nextState;
      if (!decision.emit) return;

      setToast({ id: Date.now(), kind, message });
      if (prefs.soundEnabled) {
        playBuzzerTone(kind, prefs.volume);
      }
      if (prefs.voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(message);
          utter.lang = speechLocale;
          utter.volume = prefs.volume;
          window.speechSynthesis.speak(utter);
        } catch {
          // ignore speech errors
        }
      }
    },
    [prefs, speechLocale]
  );

  return (
    <AlertContext.Provider
      value={{
        prefs,
        setSoundEnabled: v => savePrefs({ ...prefs, soundEnabled: v }),
        setVoiceEnabled: v => savePrefs({ ...prefs, voiceEnabled: v }),
        setVolume: v => savePrefs({ ...prefs, volume: Math.min(1, Math.max(0.1, v)) }),
        triggerAlert,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-[65] rounded-xl border p-3.5 shadow-xl flex items-start gap-2.5 text-xs ${
            toast.kind === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-500/40 text-emerald-900 dark:text-emerald-200'
              : toast.kind === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-500/40 text-rose-900 dark:text-rose-200'
              : toast.kind === 'warning'
              ? 'bg-amber-50 dark:bg-amber-950/90 border-amber-500/40 text-amber-900 dark:text-amber-200'
              : 'bg-white dark:bg-dark-card border-slate-200 dark:border-dark-border text-slate-800 dark:text-slate-200'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : toast.kind === 'error' ? (
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          ) : toast.kind === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-0.5 rounded hover:bg-black/10"
            aria-label="Dismiss alert"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </AlertContext.Provider>
  );
};
