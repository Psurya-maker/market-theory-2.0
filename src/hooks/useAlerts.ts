import { useContext } from 'react';
import { AlertContext, type AlertContextValue } from '../context/alertContextStore';

export function useAlerts(): AlertContextValue {
  const ctx = useContext(AlertContext);
  if (!ctx) {
    return {
      prefs: { soundEnabled: false, voiceEnabled: false, volume: 0.4 },
      setSoundEnabled: () => {},
      setVoiceEnabled: () => {},
      setVolume: () => {},
      triggerAlert: () => {},
    };
  }
  return ctx;
}
