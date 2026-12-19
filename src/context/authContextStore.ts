import { createContext } from 'react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../types';

export interface AuthContextType {
  user: User | UserProfile | null;
  userProfile: UserProfile | null;
  uid: string | null;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  isLocalFallback: boolean;
  logoutNonce: number;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
