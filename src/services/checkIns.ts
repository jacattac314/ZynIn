import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
  doc,
  getDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { CheckIn, CreateCheckInPayload, Friend } from '../types';
import { sanitizeCheckInLocation } from '../utils/privacy';
import { computeExpiresAt } from '../utils/date';
import { ZEN_TYPES_MAP } from '../constants/zenTypes';
import { CHECKINS_PAGE_LIMIT } from '../constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function docToCheckIn(id: string, data: Record<string, unknown>): CheckIn {
  return {
    id,
    userId: data.userId as string,
    zenTypeId: data.zenTypeId as string,
    zenType: ZEN_TYPES_MAP[data.zenTypeId as string],
    message: data.message as string | undefined,
    lat: data.lat as number | undefined,
    lon: data.lon as number | undefined,
    locationType: data.locationType as CheckIn['locationType'],
    timestamp:
      (data.timestamp as Timestamp)?.toDate?.()?.toISOString() ??
      new Date().toISOString(),
    expiresAt:
      data.expiresAt
        ? (data.expiresAt as Timestamp)?.toDate?.()?.toISOString()
        : undefined,
    privacy: data.privacy as CheckIn['privacy'],
  };
}

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Create a new ZenIn check-in for the current user.
 * Applies location privacy rules before saving.
 */
export async function createCheckIn(
  userId: string,
  payload: CreateCheckInPayload
): Promise<CheckIn> {
  const draft = {
    userId,
    zenTypeId: payload.zenTypeId,
    message: payload.message ?? null,
    lat: payload.lat ?? null,
    lon: payload.lon ?? null,
    locationType: payload.locationType,
    privacy: 'friends_only' as const,
  };

  // Apply location privacy before persisting
  const sanitized = sanitizeCheckInLocation(draft as Parameters<typeof sanitizeCheckInLocation>[0]);

  const expiresAt = computeExpiresAt(payload.expiresInHours ?? 8);

  const docRef = await addDoc(collection(db, 'checkIns'), {
    ...sanitized,
    timestamp: serverTimestamp(),
    expiresAt: expiresAt ? Timestamp.fromDate(new Date(expiresAt)) : null,
  });

  return {
    id: docRef.id,
    userId,
    zenTypeId: payload.zenTypeId,
    zenType: ZEN_TYPES_MAP[payload.zenTypeId],
    message: payload.message,
    lat: sanitized.lat ?? undefined,
    lon: sanitized.lon ?? undefined,
    locationType: payload.locationType,
    timestamp: new Date().toISOString(),
    expiresAt,
    privacy: 'friends_only',
  };
}

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Fetch the latest check-ins for a list of friend user IDs.
 */
export async function fetchFriendCheckIns(
  friendIds: string[]
): Promise<CheckIn[]> {
  if (friendIds.length === 0) return [];

  // Firestore 'in' queries support up to 30 items; chunk if necessary
  const chunks: string[][] = [];
  for (let i = 0; i < friendIds.length; i += 30) {
    chunks.push(friendIds.slice(i, i + 30));
  }

  const results: CheckIn[] = [];
  for (const chunk of chunks) {
    const snap = await getDocs(
      query(
        collection(db, 'checkIns'),
        where('userId', 'in', chunk),
        orderBy('timestamp', 'desc'),
        limit(CHECKINS_PAGE_LIMIT)
      )
    );
    snap.docs.forEach((d) => {
      results.push(docToCheckIn(d.id, d.data()));
    });
  }

  // Sort all combined results and keep most recent per user
  results.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const seen = new Set<string>();
  return results.filter((c) => {
    if (seen.has(c.userId)) return false;
    seen.add(c.userId);
    return true;
  });
}

/**
 * Fetch the current user's own check-in history.
 */
export async function fetchMyCheckIns(userId: string): Promise<CheckIn[]> {
  const snap = await getDocs(
    query(
      collection(db, 'checkIns'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc'),
      limit(CHECKINS_PAGE_LIMIT)
    )
  );
  return snap.docs.map((d) => docToCheckIn(d.id, d.data()));
}

/**
 * Fetch a single check-in by ID.
 */
export async function fetchCheckIn(checkInId: string): Promise<CheckIn | null> {
  const snap = await getDoc(doc(db, 'checkIns', checkInId));
  if (!snap.exists()) return null;
  return docToCheckIn(snap.id, snap.data());
}

// ─── Real-time subscription ───────────────────────────────────────────────────

/**
 * Subscribe to real-time updates for a list of friends' check-ins.
 * Calls onUpdate whenever a new check-in is created.
 */
export function subscribeToFriendCheckIns(
  friends: Friend[],
  onUpdate: (checkIn: CheckIn) => void
): Unsubscribe {
  if (friends.length === 0) return () => undefined;

  const friendIds = friends.map((f) => f.id);

  // Only listen to check-ins in the last 24 h to reduce reads
  const since = Timestamp.fromDate(new Date(Date.now() - 86_400_000));

  const q = query(
    collection(db, 'checkIns'),
    where('userId', 'in', friendIds.slice(0, 30)),
    where('timestamp', '>=', since),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(q, (snap) => {
    snap.docChanges().forEach((change) => {
      if (change.type === 'added' || change.type === 'modified') {
        onUpdate(docToCheckIn(change.doc.id, change.doc.data()));
      }
    });
  });
}
