import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import {
  saveUserProfileToCloud,
  getUserProfileFromCloud,
  deleteUserDataFromCloud
} from '../lib/syncService';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | UserProfile | null;
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Local fallback user storage key when Firebase API keys are not yet configured in .env
const LOCAL_AUTH_STORAGE_KEY = 'market_theory_local_auth_user_v1';
const LOCAL_USERS_DB_KEY = 'market_theory_local_users_db_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | UserProfile | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = () => setAuthError(null);

  // Map Firebase error codes to polished, friendly messages
  const formatAuthError = (err: any): string => {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-email':
        return 'Please provide a valid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Please contact support.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please verify your credentials.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.';
      case 'auth/network-request-failed':
        return 'Network connection issue. Please check your internet connection.';
      case 'auth/too-many-requests':
        return 'Access temporarily blocked due to many failed attempts. Try again in a few minutes.';
      default:
        return err?.message || 'An unexpected authentication error occurred.';
    }
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      // Live Firebase Auth listener
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);
          // Fetch or construct profile
          const cloudProfile = await getUserProfileFromCloud(firebaseUser.uid);
          if (cloudProfile) {
            setUserProfile(cloudProfile);
          } else {
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'Market Learner',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || null,
              createdAt: new Date().toISOString(),
              lastLoginAt: new Date().toISOString()
            };
            setUserProfile(newProfile);
            await saveUserProfileToCloud(newProfile);
          }
        } else {
          setUser(null);
          setUserProfile(null);
        }
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // Local fallback mode: check localStorage for active session
      try {
        const savedSession = localStorage.getItem(LOCAL_AUTH_STORAGE_KEY);
        if (savedSession) {
          const parsed = JSON.parse(savedSession) as UserProfile;
          setUser(parsed);
          setUserProfile(parsed);
        }
      } catch (e) {
        console.error('Failed to load local auth session:', e);
      }
      setLoading(false);
    }
  }, []);

  // 1. Email + Password Sign In
  const signInWithEmail = async (email: string, pass: string): Promise<void> => {
    setAuthError(null);
    setLoading(true);

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        setUser(cred.user);
        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: cred.user.displayName || email.split('@')[0],
          email: cred.user.email,
          photoURL: cred.user.photoURL,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile);
        setUserProfile(profile);
      } catch (err: any) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      }
    } else {
      // Local simulated auth
      try {
        const usersDbStr = localStorage.getItem(LOCAL_USERS_DB_KEY) || '[]';
        const usersDb = JSON.parse(usersDbStr);
        const existing = usersDb.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

        if (!existing || existing.password !== pass) {
          const msg = 'Invalid email or password. Please verify your credentials.';
          setAuthError(msg);
          setLoading(false);
          throw new Error(msg);
        }

        const profile: UserProfile = {
          uid: existing.uid,
          displayName: existing.displayName,
          email: existing.email,
          photoURL: null,
          createdAt: existing.createdAt,
          lastLoginAt: new Date().toISOString()
        };

        localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(profile));
        setUser(profile);
        setUserProfile(profile);
      } catch (err: any) {
        setAuthError(err.message);
        setLoading(false);
        throw err;
      }
    }
    setLoading(false);
  };

  // 2. Email + Password Sign Up
  const signUpWithEmail = async (name: string, email: string, pass: string): Promise<void> => {
    setAuthError(null);
    setLoading(true);

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        setUser(cred.user);
        if (name && cred.user) {
          await updateProfile(cred.user, { displayName: name });
        }
        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: name || email.split('@')[0],
          email: cred.user.email,
          photoURL: null,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile);
        setUserProfile(profile);
      } catch (err: any) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      }
    } else {
      // Local simulated signup
      try {
        const usersDbStr = localStorage.getItem(LOCAL_USERS_DB_KEY) || '[]';
        const usersDb = JSON.parse(usersDbStr);
        const existing = usersDb.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

        if (existing) {
          const msg = 'An account with this email already exists. Try signing in instead.';
          setAuthError(msg);
          setLoading(false);
          throw new Error(msg);
        }

        const newUid = `local_user_${Date.now()}`;
        const newRecord = {
          uid: newUid,
          displayName: name || email.split('@')[0],
          email: email.toLowerCase(),
          password: pass,
          createdAt: new Date().toISOString()
        };

        usersDb.push(newRecord);
        localStorage.setItem(LOCAL_USERS_DB_KEY, JSON.stringify(usersDb));

        const profile: UserProfile = {
          uid: newUid,
          displayName: newRecord.displayName,
          email: newRecord.email,
          photoURL: null,
          createdAt: newRecord.createdAt,
          lastLoginAt: new Date().toISOString()
        };

        localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(profile));
        setUser(profile);
        setUserProfile(profile);
      } catch (err: any) {
        setAuthError(err.message);
        setLoading(false);
        throw err;
      }
    }
    setLoading(false);
  };

  // 3. Google Sign In
  const signInWithGoogle = async (): Promise<void> => {
    setAuthError(null);
    setLoading(true);

    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        const res = await signInWithPopup(auth, googleProvider);
        setUser(res.user);
        const profile: UserProfile = {
          uid: res.user.uid,
          displayName: res.user.displayName || 'Google Learner',
          email: res.user.email,
          photoURL: res.user.photoURL,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile);
        setUserProfile(profile);
      } catch (err: any) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      }
    } else {
      // Local fallback Google simulation for offline dev/preview
      const simulatedProfile: UserProfile = {
        uid: `google_user_${Date.now()}`,
        displayName: 'Google Demo Learner',
        email: 'learner.google@example.com',
        photoURL: null,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(simulatedProfile));
      setUser(simulatedProfile);
      setUserProfile(simulatedProfile);
    }
    setLoading(false);
  };

  // 4. Sign Out
  const signOutUser = async (): Promise<void> => {
    setLoading(true);
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(LOCAL_AUTH_STORAGE_KEY);
    localStorage.removeItem('market_theory_user_progress_v2');
    localStorage.removeItem('market_theory_simulator_state_v2');
    localStorage.removeItem('market_theory_sim_quotes');
    setUser(null);
    setUserProfile(null);
    setLoading(false);
  };

  // 5. Password Reset
  const resetPassword = async (email: string): Promise<void> => {
    setAuthError(null);
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (err: any) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        throw new Error(friendly);
      }
    } else {
      // Local fallback
      console.log(`Password reset simulated for email: ${email}`);
    }
  };

  // 6. Update Display Name
  const updateDisplayName = async (name: string): Promise<void> => {
    if (!name.trim()) return;
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: name });
    }
    if (userProfile) {
      const updated = { ...userProfile, displayName: name };
      setUserProfile(updated);
      if (isFirebaseConfigured) {
        await saveUserProfileToCloud(updated);
      } else {
        localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(updated));
      }
    }
  };

  // 7. Delete Account
  const deleteAccount = async (): Promise<void> => {
    const currentUid = userProfile?.uid || (user as any)?.uid;
    if (currentUid && isFirebaseConfigured) {
      await deleteUserDataFromCloud(currentUid);
      if (auth && auth.currentUser) {
        await deleteUser(auth.currentUser);
      }
    }
    await signOutUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        isAuthenticated: Boolean(user),
        loading,
        authError,
        clearAuthError,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOutUser,
        resetPassword,
        updateDisplayName,
        deleteAccount,
        isLocalFallback: !isFirebaseConfigured
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
