import { createContext } from 'react';
import type { User } from 'firebase/auth';
import type { AccountDeletionFlowResult } from '../lib/accountDeletion';
import type { UserProfile, UserRole } from '../types';

export interface AuthContextType {
  user: User | UserProfile | null;
  userProfile: UserProfile | null;
  uid: string | null;
  role: UserRole;
  isAdmin: boolean;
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
  deleteAccount: () => Promise<AccountDeletionFlowResult>;
  isLocalFallback: boolean;
  logoutNonce: number;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
