/**
 * Read-only server-side Firestore REST API reader.
 * Uses the authenticated user's own verified Firebase ID token so Firestore security
 * rules (isOwner(userId)) are enforced natively without exposing or requiring
 * Firebase Admin SDK service-account credentials.
 */

export interface FirestoreUserDataBundle {
  fictionalSimulator: {
    cashBalance: number;
    startingBalance: number;
    holdings: Record<string, { symbol: string; shares: number; averageBuyPrice: number; totalCost: number }>;
    transactions: unknown[];
    realizedGainLoss: number;
  } | null;
  realEodSimulator: {
    cashBalance: number;
    startingCapital: number;
    holdings: Record<string, { symbol: string; exchange: string; companyName: string; shares: number; averageBuyPrice: number; totalCost: number }>;
    transactions: unknown[];
    realizedGainLoss: number;
  } | null;
  watchlists: {
    lists: Array<{ id: string; name: string; items: Array<{ symbol: string; exchange: string; name: string }> }>;
  } | null;
  learningProgress: {
    completedLessons: string[];
    quizScores: Record<string, { score: number; total: number; percentage: number; date: string }>;
    bookmarksCount: number;
  } | null;
}

type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { timestampValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

function decodeFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('stringValue' in val) return val.stringValue;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map(decodeFirestoreValue);
  }
  if ('mapValue' in val) {
    const out: Record<string, unknown> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return null;
}

async function fetchUserFirestoreDoc(
  projectId: string,
  uid: string,
  subcollection: string,
  docId: string,
  idToken: string,
  fetchFn: typeof fetch
): Promise<Record<string, unknown> | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/users/${encodeURIComponent(uid)}/${encodeURIComponent(subcollection)}/${encodeURIComponent(docId)}`;
  const res = await fetchFn(url, {
    headers: { Authorization: `Bearer ${idToken}` },
    signal: AbortSignal.timeout(3000),
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Firestore read failed for ${subcollection}/${docId} (HTTP ${res.status})`);
  }
  const json = (await res.json()) as { fields?: Record<string, FirestoreValue> };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(json.fields || {})) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

export async function readAuthorizedUserFirestoreData(options: {
  uid: string;
  idToken: string;
  needsTradingOrPortfolio: boolean;
  needsWatchlists: boolean;
  needsLearningProgress: boolean;
  env?: {
    FIREBASE_PROJECT_ID?: string;
    VITE_FIREBASE_PROJECT_ID?: string;
  };
  fetchImpl?: typeof fetch;
}): Promise<FirestoreUserDataBundle> {
  const env = options.env || (process.env as { FIREBASE_PROJECT_ID?: string; VITE_FIREBASE_PROJECT_ID?: string });
  const projectId = (env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID || '').trim();
  const fetchFn = options.fetchImpl || fetch;

  const bundle: FirestoreUserDataBundle = {
    fictionalSimulator: null,
    realEodSimulator: null,
    watchlists: null,
    learningProgress: null,
  };

  if (!projectId || !options.uid || !options.idToken) {
    return bundle;
  }

  const tasks: Promise<void>[] = [];

  if (options.needsTradingOrPortfolio) {
    tasks.push(
      fetchUserFirestoreDoc(projectId, options.uid, 'simulator', 'main', options.idToken, fetchFn).then(doc => {
        if (!doc) return;
        bundle.fictionalSimulator = {
          cashBalance: typeof doc.cashBalance === 'number' ? doc.cashBalance : 0,
          startingBalance: typeof doc.startingBalance === 'number' ? doc.startingBalance : 1_000_000,
          holdings:
            doc.holdings && typeof doc.holdings === 'object'
              ? (doc.holdings as NonNullable<FirestoreUserDataBundle['fictionalSimulator']>['holdings'])
              : {},
          transactions: Array.isArray(doc.transactions) ? doc.transactions : [],
          realizedGainLoss: typeof doc.realizedGainLoss === 'number' ? doc.realizedGainLoss : 0,
        };
      })
    );

    tasks.push(
      fetchUserFirestoreDoc(projectId, options.uid, 'realEodSimulator', 'main', options.idToken, fetchFn).then(
        doc => {
          if (!doc) return;
          bundle.realEodSimulator = {
            cashBalance: typeof doc.cashBalance === 'number' ? doc.cashBalance : 0,
            startingCapital: typeof doc.startingCapital === 'number' ? doc.startingCapital : 1_000_000,
            holdings:
              doc.holdings && typeof doc.holdings === 'object'
                ? (doc.holdings as NonNullable<FirestoreUserDataBundle['realEodSimulator']>['holdings'])
                : {},
            transactions: Array.isArray(doc.transactions) ? doc.transactions : [],
            realizedGainLoss: typeof doc.realizedGainLoss === 'number' ? doc.realizedGainLoss : 0,
          };
        }
      )
    );
  }

  if (options.needsWatchlists) {
    tasks.push(
      fetchUserFirestoreDoc(projectId, options.uid, 'watchlists', 'main', options.idToken, fetchFn).then(doc => {
        if (!doc) return;
        const lists = Array.isArray(doc.lists) ? doc.lists : [];
        bundle.watchlists = {
          lists: lists.map(l => {
            const listObj = (l && typeof l === 'object' ? l : {}) as Record<string, unknown>;
            const items = Array.isArray(listObj.items) ? listObj.items : [];
            return {
              id: typeof listObj.id === 'string' ? listObj.id : 'default',
              name: typeof listObj.name === 'string' ? listObj.name : 'Watchlist',
              items: items
                .filter(i => i && typeof i === 'object')
                .map(i => {
                  const it = i as Record<string, unknown>;
                  return {
                    symbol: typeof it.symbol === 'string' ? it.symbol : '',
                    exchange: typeof it.exchange === 'string' ? it.exchange : 'NSE',
                    name: typeof it.name === 'string' ? it.name : '',
                  };
                })
                .filter(it => it.symbol),
            };
          }),
        };
      })
    );
  }

  if (options.needsLearningProgress) {
    tasks.push(
      fetchUserFirestoreDoc(projectId, options.uid, 'progress', 'main', options.idToken, fetchFn).then(doc => {
        if (!doc) return;
        bundle.learningProgress = {
          completedLessons: Array.isArray(doc.completedLessons)
            ? doc.completedLessons.filter((x): x is string => typeof x === 'string')
            : [],
          quizScores:
            doc.quizScores && typeof doc.quizScores === 'object'
              ? (doc.quizScores as NonNullable<FirestoreUserDataBundle['learningProgress']>['quizScores'])
              : {},
          bookmarksCount: Array.isArray(doc.bookmarks) ? doc.bookmarks.length : 0,
        };
      })
    );
  }

  await Promise.all(tasks);
  return bundle;
}
