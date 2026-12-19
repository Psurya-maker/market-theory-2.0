import { useContext } from 'react';
import { TutorContext, type TutorContextValue } from '../context/tutorContextStore';

export function useTutor(): TutorContextValue {
  const ctx = useContext(TutorContext);
  if (!ctx) {
    throw new Error('useTutor must be used within a TutorProvider');
  }
  return ctx;
}
