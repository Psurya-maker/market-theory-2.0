import { useContext } from 'react';
import { SimulatorContext, SimulatorContextType } from '../context/simulatorContextStore';

export function useSimulator(): SimulatorContextType {
  const ctx = useContext(SimulatorContext);
  if (!ctx) {
    throw new Error('useSimulator must be used within a SimulatorProvider');
  }
  return ctx;
}
