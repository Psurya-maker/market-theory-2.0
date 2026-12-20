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
import {
  emitSafeAuditEvent,
  fetchServerVerifiedRole,
  getActiveFirebaseIdToken,
} from '../lib/auditClient';
import { clearUserCachedData, purgeLegacySharedStorageKeys } from '../lib/userStorage';
import { executeAccountDeletionFlow } from '../lib/accountDeletion';
import { UserProfile, UserRole } from '../types';
import { AuthContext } from './authContextStore';

// Local demo session key ONLY when Firebase API keys are not configured (zero passwords stored)
const LOCAL_AUTH_STORAGE_KEY = 'market_theory_local_auth_user_v1';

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
  const [role, setRole] = useState<UserRole>('learner');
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

        const [cloudProfile, token] = await Promise.all([
          getUserProfileFromCloud(firebaseUser.uid),
          firebaseUser.getIdToken().catch(() => null),
        ]);
        const verifiedRole = await fetchServerVerifiedRole(token);
        if (seq !== authSeqRef.current) return;

        setRole(verifiedRole);
        if (cloudProfile) {
          setUser(firebaseUser);
          setUserProfile({ ...cloudProfile, role: verifiedRole });
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Market Learner',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || null,
            role: 'learner',
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          await saveUserProfileToCloud(newProfile, { preserveExistingCreatedAt: true });
          if (seq !== authSeqRef.current) return;
          setUser(firebaseUser);
          setUserProfile({ ...newProfile, role: verifiedRole });
        }
      } else {
        setUser(null);
        setUserProfile(null);
        setRole('learner');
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
        const [existingCloud, token] = await Promise.all([
          getUserProfileFromCloud(cred.user.uid),
          cred.user.getIdToken().catch(() => null),
        ]);
        const verifiedRole = await fetchServerVerifiedRole(token);
        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: existingCloud?.displayName || cred.user.displayName || email.split('@')[0],
          email: cred.user.email,
          photoURL: cred.user.photoURL,
          role: verifiedRole,
          createdAt: existingCloud?.createdAt || new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile, { preserveExistingCreatedAt: true });
        void emitSafeAuditEvent('AUTH_LOGIN_SUCCESS', `users/${cred.user.uid}`, { method: 'password' }, token);
        if (seq <= authSeqRef.current) {
          setRole(verifiedRole);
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
      const msg =
        'Email/password authentication requires Firebase Authentication configuration in .env. Use the passwordless Demo Learner login when running without Firebase keys.';
      setAuthError(msg);
      setLoading(false);
      throw new Error(msg);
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
        const token = await cred.user.getIdToken().catch(() => null);
        const profile: UserProfile = {
          uid: cred.user.uid,
          displayName: name || email.split('@')[0],
          email: cred.user.email,
          photoURL: null,
          role: 'learner',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile);
        void emitSafeAuditEvent('AUTH_REGISTER_SUCCESS', `users/${cred.user.uid}`, { method: 'password' }, token);
        if (seq <= authSeqRef.current) {
          setRole('learner');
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
      const msg =
        'Account registration requires Firebase Authentication so passwords are securely hashed by Firebase. Use the Demo Learner sign-in for offline exploration.';
      setAuthError(msg);
      setLoading(false);
      throw new Error(msg);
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
        const [existingCloud, token] = await Promise.all([
          getUserProfileFromCloud(res.user.uid),
          res.user.getIdToken().catch(() => null),
        ]);
        const verifiedRole = await fetchServerVerifiedRole(token);
        const profile: UserProfile = {
          uid: res.user.uid,
          displayName: existingCloud?.displayName || res.user.displayName || 'Google Learner',
          email: res.user.email,
          photoURL: res.user.photoURL,
          role: verifiedRole,
          createdAt: existingCloud?.createdAt || new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        await saveUserProfileToCloud(profile, { preserveExistingCreatedAt: true });
        void emitSafeAuditEvent('AUTH_LOGIN_SUCCESS', `users/${res.user.uid}`, { method: 'google' }, token);
        if (seq <= authSeqRef.current) {
          setRole(verifiedRole);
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
        role: 'learner',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
      localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(simulatedProfile));
      setRole('learner');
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
      const token = await getActiveFirebaseIdToken();
      if (token && signingOutUid) {
        await emitSafeAuditEvent('AUTH_LOGOUT', `users/${signingOutUid}`, undefined, token);
      }
      await signOut(auth);
      // In live Firebase mode, Firestore holds authoritative data; remove local cache of signed-out UID
      clearUserCachedData(signingOutUid);
    }

    localStorage.removeItem(LOCAL_AUTH_STORAGE_KEY);
    purgeLegacySharedStorageKeys();
    setUser(null);
    setUserProfile(null);
    setRole('learner');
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
        void emitSafeAuditEvent('ACCOUNT_DISPLAY_NAME_UPDATED', `users/${updated.uid}`);
      } else {
        localStorage.setItem(LOCAL_AUTH_STORAGE_KEY, JSON.stringify(updated));
      }
    }
  };

  // 7. Delete Account
  const deleteAccount = async () => {
    const currentUid = userProfile?.uid || (user as { uid?: string } | null)?.uid || null;
    return await executeAccountDeletionFlow({
      uid: currentUid,
      isFirebaseConfigured: Boolean(isFirebaseConfigured && auth),
      lastSignInTime: auth?.currentUser?.metadata?.lastSignInTime || null,
      getIdToken: async () => {
        if (!auth?.currentUser) return null;
        try {
          return await auth.currentUser.getIdToken(true);
        } catch {
          return null;
        }
      },
      emitAudit: async token => {
        if (!currentUid) return;
        await emitSafeAuditEvent('ACCOUNT_DELETED', `users/${currentUid}`, undefined, token);
      },
      deleteLeaderboardEntries: async token => {
        const warnings: string[] = [];
        for (const mode of ['FICTIONAL_SIM', 'REAL_EOD_PAPER'] as const) {
          try {
            const res = await fetch(`/api/leaderboard?mode=${mode}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
              warnings.push(`Leaderboard (${mode}) cleanup returned HTTP ${res.status}.`);
            }
          } catch {
            warnings.push(`Leaderboard (${mode}) cleanup request failed.`);
          }
        }
        return warnings;
      },
      deleteAiConsent: async token => {
        try {
          const res = await fetch('/api/ai/consent?purge=true', {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) {
            return [`AI consent record cleanup returned HTTP ${res.status}.`];
          }
          return [];
        } catch {
          return ['AI consent record cleanup request failed.'];
        }
      },
      deleteCloudData: deleteUserDataFromCloud,
      deleteAuthUser: async () => {
        if (auth?.currentUser) {
          await deleteUser(auth.currentUser);
        }
      },
      clearLocalCache: clearUserCachedData,
      signOutCleanup: async () => {
        localStorage.removeItem(LOCAL_AUTH_STORAGE_KEY);
        purgeLegacySharedStorageKeys();
        setUser(null);
        setUserProfile(null);
        setRole('learner');
        setLogoutNonce(n => n + 1);
      },
    });
  };

  const resolvedUid = userProfile?.uid || (user as { uid?: string } | null)?.uid || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        uid: resolvedUid,
        role,
        isAdmin: role === 'admin',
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
