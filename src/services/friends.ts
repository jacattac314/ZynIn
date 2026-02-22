import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
  orderBy,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Friend, FriendRequest, FriendStatus, UserProfile } from '../types';
import { FRIENDS_PAGE_LIMIT } from '../constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const snap = await getDocs(
    query(collection(db, 'users'), where('id', '==', userId))
  );
  if (snap.empty) return null;
  const data = snap.docs[0].data();
  return {
    id: data.id,
    name: data.name,
    avatarUrl: data.avatarUrl,
    lastOnline: data.lastOnline,
  };
}

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Fetch all accepted friends for a user.
 */
export async function fetchFriends(userId: string): Promise<Friend[]> {
  const [sentSnap, receivedSnap] = await Promise.all([
    getDocs(
      query(
        collection(db, 'friends'),
        where('userId', '==', userId),
        where('status', '==', 'accepted'),
        orderBy('createdAt', 'desc')
      )
    ),
    getDocs(
      query(
        collection(db, 'friends'),
        where('friendId', '==', userId),
        where('status', '==', 'accepted'),
        orderBy('createdAt', 'desc')
      )
    ),
  ]);

  const friendIds = new Set<string>();
  const friendshipIds: Record<string, string> = {};

  sentSnap.docs.forEach((d) => {
    friendIds.add(d.data().friendId as string);
    friendshipIds[d.data().friendId as string] = d.id;
  });
  receivedSnap.docs.forEach((d) => {
    friendIds.add(d.data().userId as string);
    friendshipIds[d.data().userId as string] = d.id;
  });

  const profiles = await Promise.all(
    [...friendIds].slice(0, FRIENDS_PAGE_LIMIT).map(getUserProfile)
  );

  return profiles
    .filter((p): p is UserProfile => p !== null)
    .map((p) => ({
      ...p,
      friendshipId: friendshipIds[p.id],
    }));
}

/**
 * Fetch pending friend requests sent TO the current user (inbox).
 */
export async function fetchPendingRequests(
  userId: string
): Promise<FriendRequest[]> {
  const snap = await getDocs(
    query(
      collection(db, 'friends'),
      where('friendId', '==', userId),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    )
  );

  const requests: FriendRequest[] = await Promise.all(
    snap.docs.map(async (d) => {
      const data = d.data();
      const userProfile = await getUserProfile(data.userId as string);
      return {
        id: d.id,
        userId: data.userId as string,
        friendId: data.friendId as string,
        status: data.status as FriendStatus,
        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
        userProfile: userProfile ?? undefined,
      };
    })
  );

  return requests;
}

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Send a friend request by email or userId.
 */
export async function sendFriendRequest(
  fromUserId: string,
  toUserEmail: string
): Promise<void> {
  // Look up target user by email
  const snap = await getDocs(
    query(collection(db, 'users'), where('email', '==', toUserEmail))
  );
  if (snap.empty) {
    throw new Error('No user found with that email address.');
  }
  const toUser = snap.docs[0].data();
  const toUserId = toUser.id as string;

  if (toUserId === fromUserId) {
    throw new Error("You can't add yourself as a friend.");
  }

  // Check if already friends / pending
  const existingSnap = await getDocs(
    query(
      collection(db, 'friends'),
      where('userId', '==', fromUserId),
      where('friendId', '==', toUserId)
    )
  );
  if (!existingSnap.empty) {
    throw new Error('Friend request already sent or you are already friends.');
  }

  await addDoc(collection(db, 'friends'), {
    userId: fromUserId,
    friendId: toUserId,
    status: 'pending' as FriendStatus,
    createdAt: serverTimestamp(),
  });
}

/**
 * Accept or decline a friend request.
 */
export async function respondToFriendRequest(
  requestId: string,
  accept: boolean
): Promise<void> {
  const requestRef = doc(db, 'friends', requestId);
  if (accept) {
    await updateDoc(requestRef, {
      status: 'accepted' as FriendStatus,
      updatedAt: serverTimestamp(),
    });
  } else {
    await deleteDoc(requestRef);
  }
}

/**
 * Remove a friend (delete the friendship document).
 */
export async function removeFriend(friendshipId: string): Promise<void> {
  await deleteDoc(doc(db, 'friends', friendshipId));
}

// ─── Real-time subscriptions ──────────────────────────────────────────────────

/**
 * Subscribe to incoming friend requests in real time.
 */
export function subscribePendingRequests(
  userId: string,
  onUpdate: (requests: FriendRequest[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'friends'),
    where('friendId', '==', userId),
    where('status', '==', 'pending')
  );

  return onSnapshot(q, async (snap) => {
    const requests: FriendRequest[] = await Promise.all(
      snap.docs.map(async (d) => {
        const data = d.data();
        const userProfile = await getUserProfile(data.userId as string);
        return {
          id: d.id,
          userId: data.userId as string,
          friendId: data.friendId as string,
          status: data.status as FriendStatus,
          createdAt: data.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
          userProfile: userProfile ?? undefined,
        };
      })
    );
    onUpdate(requests);
  });
}
