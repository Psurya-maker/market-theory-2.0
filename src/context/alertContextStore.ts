import { createContext } from 'react';

export type AlertKind = 'success' | 'warning' | 'error' | 'info';

export interface AlertPrefs {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  volume: number;
}

export interface AlertContextValue {
  prefs: AlertPrefs;
  setSoundEnabled: (v: boolean) => void;
  setVoiceEnabled: (v: boolean) => void;
  setVolume: (v: number) => void;
  triggerAlert: (kind: AlertKind, message: string) => void;
}

export const AlertContext = createContext<AlertContextValue | undefined>(undefined);
