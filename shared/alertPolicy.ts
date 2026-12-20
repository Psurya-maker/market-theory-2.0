export type AlertPolicyKind = 'success' | 'warning' | 'error' | 'info';

export interface AlertPolicyState {
  lastKey: string | null;
  lastAtMs: number;
}

export interface AlertPolicyDecision {
  emit: boolean;
  reason: 'ok' | 'empty' | 'duplicate' | 'throttled';
  nextState: AlertPolicyState;
}

export function createInitialAlertPolicyState(): AlertPolicyState {
  return { lastKey: null, lastAtMs: 0 };
}

/**
 * Prevents duplicate alerts within `dedupeWindowMs` and throttles rapid-fire
 * alerts within `minIntervalMs` so repeated renders or event listeners cannot flood the UI.
 */
export function evaluateAlertPolicy(
  state: AlertPolicyState,
  input: {
    kind: AlertPolicyKind;
    message: string;
    nowMs: number;
    dedupeWindowMs?: number;
    minIntervalMs?: number;
  }
): AlertPolicyDecision {
  const trimmed = input.message.trim();
  if (!trimmed) {
    return { emit: false, reason: 'empty', nextState: state };
  }

  const dedupeWindowMs = input.dedupeWindowMs ?? 4000;
  const minIntervalMs = input.minIntervalMs ?? 600;
  const key = `${input.kind}:${trimmed}`;
  const elapsed = input.nowMs - state.lastAtMs;

  if (state.lastKey === key && elapsed >= 0 && elapsed < dedupeWindowMs) {
    return { emit: false, reason: 'duplicate', nextState: state };
  }

  if (state.lastAtMs > 0 && elapsed >= 0 && elapsed < minIntervalMs) {
    return { emit: false, reason: 'throttled', nextState: state };
  }

  return {
    emit: true,
    reason: 'ok',
    nextState: { lastKey: key, lastAtMs: input.nowMs },
  };
}
