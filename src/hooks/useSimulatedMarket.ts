import { useEffect, useSyncExternalStore } from 'react';
import {
  acquireSimulatedMarketFeed,
  getSimulatedMarketSnapshot,
  type SimulatedMarketSnapshot,
  subscribeSimulatedMarket,
} from '../lib/simulatedMarketEngine';

export function useSimulatedMarket(runFeed = false): SimulatedMarketSnapshot {
  const snap = useSyncExternalStore(
    subscribeSimulatedMarket,
    getSimulatedMarketSnapshot,
    getSimulatedMarketSnapshot
  );

  useEffect(() => {
    if (!runFeed) return;
    const release = acquireSimulatedMarketFeed();
    return () => release();
  }, [runFeed]);

  return snap;
}
