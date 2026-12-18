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
  QuizAttempt,
  Bookmark,
  WatchlistState,
  Watchlist,
  WatchlistItem
} from '../types';

// ==========================================
// 1. USER PROFILE
// ==========================================

export async function saveUserProfileToCloud(
  profile: UserProfile,
  options?: { preserveExistingCreatedAt?: boolean }
): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== profile.uid) return;
  try {
    const userRef = doc(db, 'users', profile.uid);
    const payload: Record<string, unknown> = {
      uid: profile.uid,
      displayName: profile.displayName || 'Learner',
      email: profile.email || '',
      photoURL: profile.photoURL || null,
      lastLoginAt: new Date().toISOString()
    };

    if (!options?.preserveExistingCreatedAt) {
      payload.createdAt = profile.createdAt || new Date().toISOString();
    } else {
      const existing = await getDoc(userRef);
      if (!existing.exists() || !existing.data()?.createdAt) {
        payload.createdAt = profile.createdAt || new Date().toISOString();
      }
    }

    await setDoc(userRef, payload, { merge: true });
  } catch (error) {
    console.error('Error saving user profile to Firestore:', error);
  }
}

export async function getUserProfileFromCloud(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return null;
  try {
    const userRef = doc(db, 'users', uid);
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
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return false;
  try {
    const progressRef = doc(db, 'users', uid, 'progress', 'main');
    await setDoc(progressRef, {
      completedLessons: progress.completedLessons || [],
      currentLesson: progress.currentLesson || '',
      lastVisitedLesson: progress.lastVisitedLesson || '',
      quizScores: progress.quizScores || {},
      quizAttempts: progress.quizAttempts || [],
      startedPaths: progress.startedPaths || [],
      bookmarks: progress.bookmarks || [],
      learningStreak: progress.learningStreak || 1,
      totalCompleted: progress.completedLessons.length,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving learning progress to Firestore:', error);
    return false;
  }
}

export async function getProgressFromCloud(uid: string): Promise<Partial<UserProgress> | null> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return null;
  try {
    const progressRef = doc(db, 'users', uid, 'progress', 'main');
    const snap = await getDoc(progressRef);
    if (snap.exists()) {
      return snap.data() as Partial<UserProgress>;
    }
  } catch (error) {
    console.error('Error fetching learning progress from Firestore:', error);
  }
  return null;
}

// ==========================================
// 3. QUIZ ATTEMPTS
// ==========================================

export async function saveQuizAttemptToCloud(uid: string, attempt: QuizAttempt): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  try {
    const attemptRef = doc(db, 'users', uid, 'quizAttempts', attempt.attemptId);
    await setDoc(attemptRef, attempt, { merge: true });
  } catch (error) {
    console.error('Error saving quiz attempt to Firestore:', error);
  }
}

export async function getQuizAttemptsFromCloud(uid: string): Promise<QuizAttempt[]> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return [];
  try {
    const attemptsColl = collection(db, 'users', uid, 'quizAttempts');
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
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  try {
    const bRef = doc(db, 'users', uid, 'bookmarks', bookmark.id);
    await setDoc(bRef, bookmark, { merge: true });
  } catch (error) {
    console.error('Error saving bookmark to Firestore:', error);
  }
}

export async function removeBookmarkFromCloud(uid: string, bookmarkId: string): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  try {
    const bRef = doc(db, 'users', uid, 'bookmarks', bookmarkId);
    await deleteDoc(bRef);
  } catch (error) {
    console.error('Error deleting bookmark from Firestore:', error);
  }
}

// ==========================================
// 5. SIMULATOR STATE SYNC
// ==========================================

export async function saveSimulatorToCloud(uid: string, simulator: SimulatorState): Promise<boolean> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return false;
  try {
    const simRef = doc(db, 'users', uid, 'simulator', 'main');
    await setDoc(simRef, {
      cashBalance: simulator.cashBalance,
      startingBalance: simulator.startingBalance,
      holdings: simulator.holdings || {},
      transactions: simulator.transactions || [],
      realizedGainLoss: simulator.realizedGainLoss || 0,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving simulator state to Firestore:', error);
    return false;
  }
}

export async function getSimulatorFromCloud(uid: string): Promise<SimulatorState | null> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return null;
  try {
    const simRef = doc(db, 'users', uid, 'simulator', 'main');
    const snap = await getDoc(simRef);
    if (snap.exists()) {
      return snap.data() as SimulatorState;
    }
  } catch (error) {
    console.error('Error fetching simulator state from Firestore:', error);
  }
  return null;
}

// ==========================================
// 6. DELETE USER FIRESTORE DATA
// ==========================================

export async function deleteUserDataFromCloud(uid: string): Promise<void> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  try {
    const batch = writeBatch(db);

    batch.delete(doc(db, 'users', uid, 'progress', 'main'));
    batch.delete(doc(db, 'users', uid, 'simulator', 'main'));
    batch.delete(doc(db, 'users', uid, 'watchlists', 'main'));

    const [attemptsSnap, bookmarksSnap] = await Promise.all([
      getDocs(collection(db, 'users', uid, 'quizAttempts')),
      getDocs(collection(db, 'users', uid, 'bookmarks'))
    ]);

    attemptsSnap.forEach(d => batch.delete(d.ref));
    bookmarksSnap.forEach(d => batch.delete(d.ref));

    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  } catch (error) {
    console.error('Error deleting user data from Firestore:', error);
  }
}

// ==========================================
// 7. SMART MERGE UTILITIES
// ==========================================

/**
 * Merges local device progress with cloud progress using Union and best-effort retention.
 * Guarantees zero data loss across devices.
 */
export function mergeUserProgress(
  local: UserProgress,
  cloud: Partial<UserProgress> | null
): UserProgress {
  if (!cloud) return local;

  // 1. Completed Lessons (Union of unique IDs)
  const completedLessons = Array.from(
    new Set([...(local.completedLessons || []), ...(cloud.completedLessons || [])])
  );

  // 2. Bookmarks (Union by targetId)
  const existingBookmarkTargets = new Set((local.bookmarks || []).map(b => b.targetId));
  const mergedBookmarks = [...(local.bookmarks || [])];
  for (const cb of cloud.bookmarks || []) {
    if (!existingBookmarkTargets.has(cb.targetId)) {
      mergedBookmarks.push(cb);
      existingBookmarkTargets.add(cb.targetId);
    }
  }

  // 3. Started Paths (Union)
  const startedPaths = Array.from(
    new Set([...(local.startedPaths || []), ...(cloud.startedPaths || [])])
  );

  // 4. Quiz Scores (Keep highest percentage score)
  const quizScores: Record<string, { score: number; total: number; percentage: number; date: string }> = {
    ...(local.quizScores || {})
  };
  if (cloud.quizScores) {
    for (const [quizId, cloudScore] of Object.entries(cloud.quizScores)) {
      if (!quizScores[quizId] || cloudScore.percentage > quizScores[quizId].percentage) {
        quizScores[quizId] = cloudScore;
      }
    }
  }

  // 5. Quiz Attempts (Merge by unique attemptId)
  const attemptMap = new Map<string, QuizAttempt>();
  for (const a of local.quizAttempts || []) {
    attemptMap.set(a.attemptId, a);
  }
  for (const a of cloud.quizAttempts || []) {
    attemptMap.set(a.attemptId, a);
  }
  const quizAttempts = Array.from(attemptMap.values()).sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  // 6. Current Lesson & Last Visited Lesson
  const currentLesson = cloud.currentLesson || local.currentLesson || 'intro-to-stock-market';
  const lastVisitedLesson = cloud.lastVisitedLesson || local.lastVisitedLesson || 'intro-to-stock-market';

  // 7. Streak
  const learningStreak = Math.max(local.learningStreak || 1, cloud.learningStreak || 1);

  return {
    completedLessons,
    currentLesson,
    lastVisitedLesson,
    quizScores,
    quizAttempts,
    startedPaths,
    bookmarks: mergedBookmarks,
    learningStreak,
    updatedAt: new Date().toISOString()
  };
}

/**
 * Merges simulated paper portfolios from local and cloud.
 */
export function mergeSimulatorState(
  local: SimulatorState,
  cloud: SimulatorState | null
): SimulatorState {
  if (!cloud) return local;

  // If local has 0 transactions but cloud has transactions, cloud is authoritative
  if (local.transactions.length === 0 && cloud.transactions.length > 0) {
    return cloud;
  }

  // Merge unique transactions by ID
  const txMap = new Map();
  for (const tx of local.transactions || []) {
    txMap.set(tx.id, tx);
  }
  for (const tx of cloud.transactions || []) {
    txMap.set(tx.id, tx);
  }
  const transactions = Array.from(txMap.values());

  // Use the state that has more recent activity
  const localTime = new Date(local.lastUpdated || 0).getTime();
  const cloudTime = new Date(cloud.lastUpdated || 0).getTime();

  if (cloudTime > localTime && Object.keys(cloud.holdings || {}).length > 0) {
    return {
      ...cloud,
      transactions
    };
  }

  return {
    ...local,
    transactions
  };
}

// ==========================================
// 8. WATCHLISTS SYNC & MERGE
// ==========================================

export async function saveWatchlistsToCloud(uid: string, watchlists: WatchlistState): Promise<boolean> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return false;
  try {
    const wlRef = doc(db, 'users', uid, 'watchlists', 'main');
    await setDoc(wlRef, {
      lists: watchlists.lists || [],
      activeListId: watchlists.activeListId || '',
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (error) {
    console.error('Error saving watchlists to Firestore:', error);
    return false;
  }
}

export async function getWatchlistsFromCloud(uid: string): Promise<WatchlistState | null> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser || auth.currentUser.uid !== uid) return null;
  try {
    const wlRef = doc(db, 'users', uid, 'watchlists', 'main');
    const snap = await getDoc(wlRef);
    if (snap.exists()) {
      return snap.data() as WatchlistState;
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
  local: WatchlistState,
  cloud: WatchlistState | null
): WatchlistState {
  if (!cloud || !Array.isArray(cloud.lists) || cloud.lists.length === 0) return local;

  const listMap = new Map<string, Watchlist>();
  for (const l of local.lists || []) {
    listMap.set(l.id, l);
  }
  for (const cl of cloud.lists || []) {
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
  const activeListId = lists.some(l => l.id === cloud.activeListId)
    ? cloud.activeListId
    : lists[0]?.id || local.activeListId;

  return {
    lists,
    activeListId,
    updatedAt: new Date().toISOString()
  };
}
