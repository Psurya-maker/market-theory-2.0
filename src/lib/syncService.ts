import {
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured } from './firebase';
import {
  UserProfile,
  UserProgress,
  SimulatorState,
  SimulatorDailySnapshot,
  QuizAttempt,
  Bookmark,
  WatchlistState,
  Watchlist,
  WatchlistItem
} from '../types';
import { buildDailyPortfolioSeries } from '../../shared/portfolioMetrics';

export function sanitizeSimulatorDailyHistory(
  raw: unknown,
  startingBalance: number
): SimulatorDailySnapshot[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const safeStart =
    Number.isFinite(startingBalance) && startingBalance > 0 ? startingBalance : 100000;
  const inputs = raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object' && !Array.isArray(item)))
    .map(item => ({
      tradeDate: typeof item.tradeDate === 'string' ? item.tradeDate.trim() : '',
      portfolioValue: Number(item.portfolioValue),
      cashBalance: Number(item.cashBalance),
      investedValue: Number(item.investedValue),
    }));
  return buildDailyPortfolioSeries(inputs, safeStart, 120);
}

function assertSameAuthenticatedUid(uid: string): boolean {
  return Boolean(isFirebaseConfigured && db && auth?.currentUser && uid && auth.currentUser.uid === uid);
}

// ==========================================
// 1. USER PROFILE
// ==========================================

export async function saveUserProfileToCloud(
  profile: UserProfile,
  options?: { preserveExistingCreatedAt?: boolean }
): Promise<void> {
  if (!assertSameAuthenticatedUid(profile.uid)) return;
  try {
    const userRef = doc(db!, 'users', profile.uid);
    const payload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: profile.displayName || 'Learner',
      email: profile.email || '',
      photoURL: profile.photoURL || null,
      lastLoginAt: new Date().toISOString()
    };

    const existing = await getDoc(userRef);
    if (!options?.preserveExistingCreatedAt) {
      payload.createdAt = profile.createdAt || new Date().toISOString();
    } else if (!existing.exists() || !existing.data()?.createdAt) {
      payload.createdAt = profile.createdAt || new Date().toISOString();
    }
    if (!existing.exists() || !existing.data()?.role) {
      // Clients can only initialize default 'learner' role; admin assignment is server-side only
      payload.role = 'learner';
    }

    await setDoc(userRef, payload, { merge: true });
  } catch (error) {
    console.error('Error saving user profile to Firestore:', error);
  }
}

export async function getUserProfileFromCloud(uid: string): Promise<UserProfile | null> {
  if (!assertSameAuthenticatedUid(uid)) return null;
  try {
    const userRef = doc(db!, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
  } catch (error) {
    console.error('Error fetching user profile from Firestore:', error);
  }
  return null;
}

// ==========================================
// 2. LEARNING PROGRESS SYNC
// ==========================================

export async function saveProgressToCloud(uid: string, progress: UserProgress): Promise<boolean> {
  if (!assertSameAuthenticatedUid(uid)) return false;
  if (progress.ownerUid && progress.ownerUid !== uid) return false;
  try {
    const progressRef = doc(db!, 'users', uid, 'progress', 'main');
    await setDoc(progressRef, {
      ownerUid: uid,
      completedLessons: progress.completedLessons || [],
      currentLesson: progress.currentLesson || '',
      lastVisitedLesson: progress.lastVisitedLesson || '',
      quizScores: progress.quizScores || {},
      quizAttempts: progress.quizAttempts || [],
      startedPaths: progress.startedPaths || [],
      bookmarks: progress.bookmarks || [],
      learningStreak: progress.learningStreak || 1,
      totalCompleted: progress.completedLessons.length,
      updatedAt: progress.updatedAt || new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving learning progress to Firestore:', error);
    return false;
  }
}

export async function getProgressFromCloud(uid: string): Promise<Partial<UserProgress> | null> {
  if (!assertSameAuthenticatedUid(uid)) return null;
  try {
    const progressRef = doc(db!, 'users', uid, 'progress', 'main');
    const snap = await getDoc(progressRef);
    if (snap.exists()) {
      return snap.data() as Partial<UserProgress>;
    }
  } catch (error) {
    console.error('Error fetching learning progress from Firestore:', error);
  }
  return null;
}

export async function resetProgressInCloud(uid: string, freshProgress: UserProgress): Promise<boolean> {
  if (!assertSameAuthenticatedUid(uid)) return false;
  try {
    const batch = writeBatch(db!);
    const [attemptsSnap, bookmarksSnap] = await Promise.all([
      getDocs(collection(db!, 'users', uid, 'quizAttempts')),
      getDocs(collection(db!, 'users', uid, 'bookmarks'))
    ]);
    attemptsSnap.forEach(d => batch.delete(d.ref));
    bookmarksSnap.forEach(d => batch.delete(d.ref));

    const progressRef = doc(db!, 'users', uid, 'progress', 'main');
    batch.set(progressRef, {
      ownerUid: uid,
      completedLessons: [],
      currentLesson: freshProgress.currentLesson,
      lastVisitedLesson: freshProgress.lastVisitedLesson,
      quizScores: {},
      quizAttempts: [],
      startedPaths: [],
      bookmarks: [],
      learningStreak: 1,
      totalCompleted: 0,
      updatedAt: freshProgress.updatedAt
    });
    await batch.commit();
    return true;
  } catch (error) {
    console.error('Error resetting progress in Firestore:', error);
    return false;
  }
}

// ==========================================
// 3. QUIZ ATTEMPTS
// ==========================================

export async function saveQuizAttemptToCloud(uid: string, attempt: QuizAttempt): Promise<void> {
  if (!assertSameAuthenticatedUid(uid)) return;
  try {
    const attemptRef = doc(db!, 'users', uid, 'quizAttempts', attempt.attemptId);
    await setDoc(attemptRef, attempt, { merge: true });
  } catch (error) {
    console.error('Error saving quiz attempt to Firestore:', error);
  }
}

export async function getQuizAttemptsFromCloud(uid: string): Promise<QuizAttempt[]> {
  if (!assertSameAuthenticatedUid(uid)) return [];
  try {
    const attemptsColl = collection(db!, 'users', uid, 'quizAttempts');
    const snap = await getDocs(attemptsColl);
    return snap.docs.map(d => d.data() as QuizAttempt);
  } catch (error) {
    console.error('Error fetching quiz attempts from Firestore:', error);
    return [];
  }
}

// ==========================================
// 4. BOOKMARKS
// ==========================================

export async function saveBookmarkToCloud(uid: string, bookmark: Bookmark): Promise<void> {
  if (!assertSameAuthenticatedUid(uid)) return;
  try {
    const bRef = doc(db!, 'users', uid, 'bookmarks', bookmark.id);
    await setDoc(bRef, bookmark, { merge: true });
  } catch (error) {
    console.error('Error saving bookmark to Firestore:', error);
  }
}

export async function removeBookmarkFromCloud(uid: string, bookmarkId: string): Promise<void> {
  if (!assertSameAuthenticatedUid(uid)) return;
  try {
    const bRef = doc(db!, 'users', uid, 'bookmarks', bookmarkId);
    await deleteDoc(bRef);
  } catch (error) {
    console.error('Error deleting bookmark from Firestore:', error);
  }
}

// ==========================================
// 5. SIMULATOR STATE SYNC
// ==========================================

export async function saveSimulatorToCloud(uid: string, simulator: SimulatorState): Promise<boolean> {
  if (!assertSameAuthenticatedUid(uid)) return false;
  if (simulator.ownerUid && simulator.ownerUid !== uid) return false;
  const timestamp = simulator.lastUpdated || new Date().toISOString();
  const dailyHistory = sanitizeSimulatorDailyHistory(
    simulator.dailyHistory,
    simulator.startingBalance
  );
  try {
    const simRef = doc(db!, 'users', uid, 'simulator', 'main');
    await setDoc(simRef, {
      ownerUid: uid,
      cashBalance: simulator.cashBalance,
      startingBalance: simulator.startingBalance,
      holdings: simulator.holdings || {},
      transactions: simulator.transactions || [],
      realizedGainLoss: simulator.realizedGainLoss || 0,
      dailyHistory,
      lastUpdated: timestamp,
      updatedAt: timestamp
    });
    return true;
  } catch (error) {
    console.error('Error saving simulator state to Firestore:', error);
    return false;
  }
}

export async function getSimulatorFromCloud(uid: string): Promise<SimulatorState | null> {
  if (!assertSameAuthenticatedUid(uid)) return null;
  try {
    const simRef = doc(db!, 'users', uid, 'simulator', 'main');
    const snap = await getDoc(simRef);
    if (snap.exists()) {
      const raw = snap.data() as SimulatorState & { updatedAt?: string };
      return {
        ...raw,
        ownerUid: uid,
        dailyHistory: sanitizeSimulatorDailyHistory(raw.dailyHistory, raw.startingBalance),
        lastUpdated: raw.lastUpdated || raw.updatedAt || new Date().toISOString()
      };
    }
  } catch (error) {
    console.error('Error fetching simulator state from Firestore:', error);
  }
  return null;
}

// ==========================================
// 6. DELETE USER FIRESTORE DATA
// ==========================================

export async function deleteUserDataFromCloud(
  uid: string
): Promise<{ ok: boolean; warnings: string[] }> {
  if (!assertSameAuthenticatedUid(uid)) {
    return { ok: false, warnings: ['Authenticated UID mismatch prevented cloud deletion.'] };
  }
  const warnings: string[] = [];
  try {
    const batch = writeBatch(db!);

    batch.delete(doc(db!, 'users', uid, 'progress', 'main'));
    batch.delete(doc(db!, 'users', uid, 'simulator', 'main'));
    batch.delete(doc(db!, 'users', uid, 'realEodSimulator', 'main'));
    batch.delete(doc(db!, 'users', uid, 'watchlists', 'main'));
    batch.delete(doc(db!, 'users', uid, 'aiConsent', 'main'));

    const [attemptsSnap, bookmarksSnap, activitySnap] = await Promise.all([
      getDocs(collection(db!, 'users', uid, 'quizAttempts')),
      getDocs(collection(db!, 'users', uid, 'bookmarks')),
      getDocs(collection(db!, 'users', uid, 'activity')),
    ]);

    attemptsSnap.forEach(d => batch.delete(d.ref));
    bookmarksSnap.forEach(d => batch.delete(d.ref));
    activitySnap.forEach(d => batch.delete(d.ref));

    batch.delete(doc(db!, 'users', uid));
    await batch.commit();
    return { ok: true, warnings };
  } catch (error) {
    console.error('Error deleting user data from Firestore:', error);
    warnings.push('One or more Firestore user documents could not be deleted.');
    return { ok: false, warnings };
  }
}

// ==========================================
// 7. STRICT OWNER-VERIFIED MERGE UTILITIES
// ==========================================

/**
 * Merges same-UID offline cache with same-UID cloud progress.
 * Refuses to merge if either payload belongs to a different ownerUid.
 */
export function mergeUserProgress(
  sameUidLocal: UserProgress | null,
  cloud: Partial<UserProgress> | null,
  fallbackInitial: UserProgress
): UserProgress {
  const expectedOwner = fallbackInitial.ownerUid;
  const safeLocal =
    sameUidLocal && (!sameUidLocal.ownerUid || !expectedOwner || sameUidLocal.ownerUid === expectedOwner)
      ? sameUidLocal
      : null;
  const safeCloud =
    cloud && (!cloud.ownerUid || !expectedOwner || cloud.ownerUid === expectedOwner)
      ? cloud
      : null;

  if (!safeCloud && !safeLocal) return fallbackInitial;
  if (!safeCloud) return { ...fallbackInitial, ...safeLocal, ownerUid: expectedOwner };
  if (!safeLocal) {
    return {
      ...fallbackInitial,
      ...safeCloud,
      ownerUid: expectedOwner,
      completedLessons: safeCloud.completedLessons || [],
      quizScores: safeCloud.quizScores || {},
      quizAttempts: safeCloud.quizAttempts || [],
      startedPaths: safeCloud.startedPaths || [],
      bookmarks: safeCloud.bookmarks || []
    };
  }

  // Merge offline-same-UID cache + same-UID cloud
  const completedLessons = Array.from(
    new Set([...(safeLocal.completedLessons || []), ...(safeCloud.completedLessons || [])])
  );

  const existingBookmarkTargets = new Set((safeLocal.bookmarks || []).map(b => b.targetId));
  const mergedBookmarks = [...(safeLocal.bookmarks || [])];
  for (const cb of safeCloud.bookmarks || []) {
    if (!existingBookmarkTargets.has(cb.targetId)) {
      mergedBookmarks.push(cb);
      existingBookmarkTargets.add(cb.targetId);
    }
  }

  const startedPaths = Array.from(
    new Set([...(safeLocal.startedPaths || []), ...(safeCloud.startedPaths || [])])
  );

  const quizScores: Record<string, { score: number; total: number; percentage: number; date: string }> = {
    ...(safeLocal.quizScores || {})
  };
  if (safeCloud.quizScores) {
    for (const [quizId, cloudScore] of Object.entries(safeCloud.quizScores)) {
      if (!quizScores[quizId] || cloudScore.percentage > quizScores[quizId].percentage) {
        quizScores[quizId] = cloudScore;
      }
    }
  }

  const attemptMap = new Map<string, QuizAttempt>();
  for (const a of safeLocal.quizAttempts || []) {
    attemptMap.set(a.attemptId, a);
  }
  for (const a of safeCloud.quizAttempts || []) {
    attemptMap.set(a.attemptId, a);
  }
  const quizAttempts = Array.from(attemptMap.values()).sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  const localTs = Date.parse(safeLocal.updatedAt || '') || 0;
  const cloudTs = Date.parse(safeCloud.updatedAt || '') || 0;
  const newerCurrent = cloudTs >= localTs ? safeCloud.currentLesson : safeLocal.currentLesson;
  const newerVisited = cloudTs >= localTs ? safeCloud.lastVisitedLesson : safeLocal.lastVisitedLesson;

  return {
    ownerUid: expectedOwner,
    completedLessons,
    currentLesson: newerCurrent || fallbackInitial.currentLesson,
    lastVisitedLesson: newerVisited || fallbackInitial.lastVisitedLesson,
    quizScores,
    quizAttempts,
    startedPaths,
    bookmarks: mergedBookmarks,
    learningStreak: Math.max(safeLocal.learningStreak || 1, safeCloud.learningStreak || 1),
    updatedAt: new Date(Math.max(localTs, cloudTs) || Date.now()).toISOString()
  };
}

/**
 * Merges same-UID simulator state.
 * Cloud is authoritative unless same-UID local cache has a strictly newer timestamp.
 */
export function mergeSimulatorState(
  sameUidLocal: SimulatorState | null,
  cloud: SimulatorState | null,
  fallbackInitial: SimulatorState
): SimulatorState {
  const expectedOwner = fallbackInitial.ownerUid;
  const safeLocal =
    sameUidLocal && (!sameUidLocal.ownerUid || !expectedOwner || sameUidLocal.ownerUid === expectedOwner)
      ? sameUidLocal
      : null;
  const safeCloud =
    cloud && (!cloud.ownerUid || !expectedOwner || cloud.ownerUid === expectedOwner)
      ? cloud
      : null;

  if (!safeCloud && !safeLocal) return fallbackInitial;
  if (!safeCloud) {
    return {
      ...safeLocal!,
      ownerUid: expectedOwner,
      dailyHistory: sanitizeSimulatorDailyHistory(safeLocal!.dailyHistory, safeLocal!.startingBalance),
    };
  }
  if (!safeLocal) {
    return {
      ...safeCloud,
      ownerUid: expectedOwner,
      dailyHistory: sanitizeSimulatorDailyHistory(safeCloud.dailyHistory, safeCloud.startingBalance),
    };
  }

  const localTime = Date.parse(safeLocal.lastUpdated || '') || 0;
  const cloudTime = Date.parse(safeCloud.lastUpdated || '') || 0;

  // Prefer whichever snapshot for THIS UID was updated most recently (respects resets and cash updates)
  if (cloudTime >= localTime) {
    return {
      ...safeCloud,
      ownerUid: expectedOwner,
      dailyHistory: sanitizeSimulatorDailyHistory(safeCloud.dailyHistory, safeCloud.startingBalance),
    };
  }

  return {
    ...safeLocal,
    ownerUid: expectedOwner,
    dailyHistory: sanitizeSimulatorDailyHistory(safeLocal.dailyHistory, safeLocal.startingBalance),
  };
}

// ==========================================
// 8. WATCHLISTS SYNC & MERGE
// ==========================================

export async function saveWatchlistsToCloud(uid: string, watchlists: WatchlistState): Promise<boolean> {
  if (!assertSameAuthenticatedUid(uid)) return false;
  if (watchlists.ownerUid && watchlists.ownerUid !== uid) return false;
  try {
    const wlRef = doc(db!, 'users', uid, 'watchlists', 'main');
    await setDoc(wlRef, {
      ownerUid: uid,
      lists: watchlists.lists || [],
      activeListId: watchlists.activeListId || '',
      updatedAt: watchlists.updatedAt || new Date().toISOString()
    });
    return true;
  } catch (error) {
    console.error('Error saving watchlists to Firestore:', error);
    return false;
  }
}

export async function getWatchlistsFromCloud(uid: string): Promise<WatchlistState | null> {
  if (!assertSameAuthenticatedUid(uid)) return null;
  try {
    const wlRef = doc(db!, 'users', uid, 'watchlists', 'main');
    const snap = await getDoc(wlRef);
    if (snap.exists()) {
      const data = snap.data() as WatchlistState;
      return { ...data, ownerUid: uid };
    }
  } catch (error) {
    console.error('Error fetching watchlists from Firestore:', error);
  }
  return null;
}

function mergeWatchlistItems(a: WatchlistItem[], b: WatchlistItem[]): WatchlistItem[] {
  const map = new Map<string, WatchlistItem>();
  for (const item of [...a, ...b]) {
    const key = `${item.exchange}:${item.symbol}`;
    if (!map.has(key)) {
      map.set(key, item);
    }
  }
  return Array.from(map.values());
}

export function mergeWatchlistState(
  sameUidLocal: WatchlistState | null,
  cloud: WatchlistState | null,
  fallbackInitial: WatchlistState
): WatchlistState {
  const expectedOwner = fallbackInitial.ownerUid;
  const safeLocal =
    sameUidLocal && (!sameUidLocal.ownerUid || !expectedOwner || sameUidLocal.ownerUid === expectedOwner)
      ? sameUidLocal
      : null;
  const safeCloud =
    cloud && Array.isArray(cloud.lists) && cloud.lists.length > 0 && (!cloud.ownerUid || !expectedOwner || cloud.ownerUid === expectedOwner)
      ? cloud
      : null;

  if (!safeCloud && !safeLocal) return fallbackInitial;
  if (!safeCloud) return { ...safeLocal!, ownerUid: expectedOwner };
  if (!safeLocal) return { ...safeCloud, ownerUid: expectedOwner };

  const localTs = Date.parse(safeLocal.updatedAt || '') || 0;
  const cloudTs = Date.parse(safeCloud.updatedAt || '') || 0;
  if (cloudTs >= localTs) {
    return { ...safeCloud, ownerUid: expectedOwner };
  }

  const listMap = new Map<string, Watchlist>();
  for (const l of safeLocal.lists || []) {
    listMap.set(l.id, l);
  }
  for (const cl of safeCloud.lists || []) {
    const existing = listMap.get(cl.id);
    if (existing) {
      listMap.set(cl.id, {
        ...existing,
        name: Date.parse(cl.updatedAt) > Date.parse(existing.updatedAt) ? cl.name : existing.name,
        items: mergeWatchlistItems(existing.items || [], cl.items || []),
        updatedAt: new Date().toISOString()
      });
    } else {
      listMap.set(cl.id, cl);
    }
  }

  const lists = Array.from(listMap.values());
  const activeListId = lists.some(l => l.id === safeLocal.activeListId)
    ? safeLocal.activeListId
    : lists[0]?.id || safeCloud.activeListId;

  return {
    ownerUid: expectedOwner,
    lists,
    activeListId,
    updatedAt: new Date().toISOString()
  };
}
