import React, { useState, useEffect, useRef } from 'react';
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
import { clearUserCachedData, purgeLegacySharedStorageKeys } from '../lib/userStorage';
import { UserProfile } from '../types';
import { AuthContext } from './authContextStore';

// Local fallback user storage key when Firebase API keys are not yet configured in .env
const LOCAL_AUTH_STORAGE_KEY = 'market_theory_local_auth_user_v1';
const LOCAL_USERS_DB_KEY = 'market_theory_local_users_db_v1';

function readInitialLocalSession(): UserProfile | null {
  purgeLegacySharedStorageKeys();
  if (isFirebaseConfigured && auth) return null;
  try {
    const savedSession = localStorage.getItem(LOCAL_AUTH_STORAGE_KEY);
    if (savedSession) {
      return JSON.parse(savedSession) as UserProfile;
    }
  } catch (e) {
    console.error('Failed to load local auth session:', e);
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialLocal] = useState<UserProfile | null>(() => readInitialLocalSession());
  const [user, setUser] = useState<User | UserProfile | null>(initialLocal);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(initialLocal);
  const [loading, setLoading] = useState<boolean>(Boolean(isFirebaseConfigured && auth));
  const [authError, setAuthError] = useState<string | null>(null);
  const [logoutNonce, setLogoutNonce] = useState<number>(0);

  // Prevents older async auth callbacks from overwriting newer user sessions
  const authSeqRef = useRef<number>(0);
  const manualAuthInFlightRef = useRef<boolean>(false);

  const clearAuthError = () => setAuthError(null);

  const formatAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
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
        return (err as { message?: string })?.message || 'An unexpected authentication error occurred.';
    }
  };

  useEffect(() => {
    purgeLegacySharedStorageKeys();
    if (!isFirebaseConfigured || !auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const seq = ++authSeqRef.current;

      if (firebaseUser) {
        // Wait briefly if explicit signIn/signUp is saving custom displayName/profile
        if (manualAuthInFlightRef.current) {
          setUser(firebaseUser);
          return;
        }

        const cloudProfile = await getUserProfileFromCloud(firebaseUser.uid);
        if (seq !== authSeqRef.current) return;

        if (cloudProfile) {
          setUser(firebaseUser);
          setUserProfile(cloudProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Market Learner',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || null,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          await saveUserProfileToCloud(newProfile, { preserveExistingCreatedAt: true });
          if (seq !== authSeqRef.current) return;
          setUser(firebaseUser);
          setUserProfile(newProfile);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }

      if (seq === authSeqRef.current) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 1. Email + Password Sign In
  const signInWithEmail = async (email: string, pass: string): Promise<void> => {
    setAuthError(null);
    setLoading(true);
    const seq = ++authSeqRef.current;

    if (isFirebaseConfigured && auth) {
      manualAuthInFlightRef.current = true;
      try {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        const existingCloud = await getUserProfileFromCloud(cred.user.uid);
        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: existingCloud?.displayName || cred.user.displayName || email.split('@')[0],
          email: cred.user.email,
          photoURL: cred.user.photoURL,
          createdAt: existingCloud?.createdAt || new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile, { preserveExistingCreatedAt: true });
        if (seq <= authSeqRef.current) {
          setUser(cred.user);
          setUserProfile(profile);
        }
      } catch (err: unknown) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      } finally {
        manualAuthInFlightRef.current = false;
      }
    } else {
      try {
        const usersDbStr = localStorage.getItem(LOCAL_USERS_DB_KEY) || '[]';
        const usersDb = JSON.parse(usersDbStr) as Array<{
          uid: string;
          displayName: string;
          email: string;
          password: string;
          createdAt: string;
        }>;
        const existing = usersDb.find(u => u.email.toLowerCase() === email.toLowerCase());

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
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Sign-in failed.';
        setAuthError(msg);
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
    const seq = ++authSeqRef.current;

    if (isFirebaseConfigured && auth) {
      manualAuthInFlightRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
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
        if (seq <= authSeqRef.current) {
          setUser(cred.user);
          setUserProfile(profile);
        }
      } catch (err: unknown) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      } finally {
        manualAuthInFlightRef.current = false;
      }
    } else {
      try {
        const usersDbStr = localStorage.getItem(LOCAL_USERS_DB_KEY) || '[]';
        const usersDb = JSON.parse(usersDbStr) as Array<{
          uid: string;
          displayName: string;
          email: string;
          password: string;
          createdAt: string;
        }>;
        const existing = usersDb.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (existing) {
          const msg = 'An account with this email already exists. Try signing in instead.';
          setAuthError(msg);
          setLoading(false);
          throw new Error(msg);
        }

        const newUid = `local_user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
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
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Sign-up failed.';
        setAuthError(msg);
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
    const seq = ++authSeqRef.current;

    if (isFirebaseConfigured && auth && googleProvider) {
      manualAuthInFlightRef.current = true;
      try {
        const res = await signInWithPopup(auth, googleProvider);
        const existingCloud = await getUserProfileFromCloud(res.user.uid);
        const profile: UserProfile = {
          uid: res.user.uid,
          displayName: existingCloud?.displayName || res.user.displayName || 'Google Learner',
          email: res.user.email,
          photoURL: res.user.photoURL,
          createdAt: existingCloud?.createdAt || new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile, { preserveExistingCreatedAt: true });
        if (seq <= authSeqRef.current) {
          setUser(res.user);
          setUserProfile(profile);
        }
      } catch (err: unknown) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        setLoading(false);
        throw new Error(friendly);
      } finally {
        manualAuthInFlightRef.current = false;
      }
    } else {
      const simulatedProfile: UserProfile = {
        uid: 'local_google_demo_user',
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
    const signingOutUid = userProfile?.uid || (user as { uid?: string } | null)?.uid || null;
    authSeqRef.current += 1;
    setLoading(true);

    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      // In live Firebase mode, Firestore holds authoritative data; remove local cache of signed-out UID
      clearUserCachedData(signingOutUid);
    }

    localStorage.removeItem(LOCAL_AUTH_STORAGE_KEY);
    purgeLegacySharedStorageKeys();
    setUser(null);
    setUserProfile(null);
    setLogoutNonce(n => n + 1);
    setLoading(false);
  };

  // 5. Password Reset
  const resetPassword = async (email: string): Promise<void> => {
    setAuthError(null);
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (err: unknown) {
        const friendly = formatAuthError(err);
        setAuthError(friendly);
        throw new Error(friendly);
      }
    } else {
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
    const currentUid = userProfile?.uid || (user as { uid?: string } | null)?.uid || null;
    if (currentUid && isFirebaseConfigured) {
      await deleteUserDataFromCloud(currentUid);
      if (auth && auth.currentUser) {
        await deleteUser(auth.currentUser);
      }
    }
    clearUserCachedData(currentUid);
    await signOutUser();
  };

  const resolvedUid = userProfile?.uid || (user as { uid?: string } | null)?.uid || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        uid: resolvedUid,
        isAuthenticated: Boolean(resolvedUid),
        isAuthReady: !loading,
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
        isLocalFallback: !isFirebaseConfigured,
        logoutNonce
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
