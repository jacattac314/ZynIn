/**
 * Cloud Functions – Check-in triggers.
 *
 * onCreate: When a new check-in is written to Firestore, fan-out push
 *           notifications to all friends of the posting user.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();
const messaging = admin.messaging();

interface FriendDoc {
  userId: string;
  friendId: string;
  status: 'pending' | 'accepted' | 'declined';
}

interface UserDoc {
  id: string;
  name: string;
  fcmToken?: string;
}

interface CheckInDoc {
  userId: string;
  zenTypeId: string;
  message?: string;
  locationType: 'exact' | 'neighborhood' | 'hidden';
}

/**
 * Triggered when a new ZenIn check-in document is created.
 * Sends FCM push notifications to all accepted friends.
 */
export const onCheckInCreated = functions.firestore
  .document('checkIns/{checkInId}')
  .onCreate(async (snap, context) => {
    const checkIn = snap.data() as CheckInDoc;
    const { checkInId } = context.params;

    // Fetch the posting user's profile
    const userSnap = await db.collection('users').doc(checkIn.userId).get();
    if (!userSnap.exists) return;
    const poster = userSnap.data() as UserDoc;

    // Find all accepted friends (in both directions)
    const [sentSnap, receivedSnap] = await Promise.all([
      db
        .collection('friends')
        .where('userId', '==', checkIn.userId)
        .where('status', '==', 'accepted')
        .get(),
      db
        .collection('friends')
        .where('friendId', '==', checkIn.userId)
        .where('status', '==', 'accepted')
        .get(),
    ]);

    const friendIds = new Set<string>();
    sentSnap.docs.forEach((d) => {
      const data = d.data() as FriendDoc;
      friendIds.add(data.friendId);
    });
    receivedSnap.docs.forEach((d) => {
      const data = d.data() as FriendDoc;
      friendIds.add(data.userId);
    });

    if (friendIds.size === 0) return;

    // Fetch FCM tokens for all friends
    const friendDocs = await Promise.all(
      [...friendIds].map((fid) => db.collection('users').doc(fid).get())
    );

    const tokens: string[] = [];
    for (const doc of friendDocs) {
      if (!doc.exists) continue;
      const friend = doc.data() as UserDoc;
      if (friend.fcmToken) tokens.push(friend.fcmToken);
    }

    if (tokens.length === 0) return;

    // Build notification body
    const zenLabel = checkIn.zenTypeId.replace(/_/g, ' ');
    const body = checkIn.message
      ? `"${checkIn.message.slice(0, 80)}"`
      : `is feeling ${zenLabel}`;

    // Create in-app notification documents for each friend
    const notifBatch = db.batch();
    [...friendIds].forEach((friendId) => {
      const notifRef = db.collection('notifications').doc();
      notifBatch.set(notifRef, {
        toUserId: friendId,
        fromUserId: checkIn.userId,
        type: 'zen_in',
        refId: checkInId,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });
    await notifBatch.commit();

    // Send FCM push in batches of 500 (FCM limit)
    const batchSize = 500;
    for (let i = 0; i < tokens.length; i += batchSize) {
      const chunk = tokens.slice(i, i + batchSize);
      const message: admin.messaging.MulticastMessage = {
        tokens: chunk,
        notification: {
          title: `${poster.name} ZenIned!`,
          body,
        },
        data: {
          type: 'zen_in',
          checkInId,
          userId: checkIn.userId,
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'default',
            color: '#6C63FF',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      };

      const response = await messaging.sendEachForMulticast(message);
      functions.logger.info(
        `Push sent: ${response.successCount} success, ${response.failureCount} failure`,
        { checkInId }
      );

      // Clean up invalid tokens
      const invalidTokens: string[] = [];
      response.responses.forEach((resp, idx) => {
        if (
          !resp.success &&
          (resp.error?.code === 'messaging/invalid-registration-token' ||
            resp.error?.code === 'messaging/registration-token-not-registered')
        ) {
          invalidTokens.push(chunk[idx]);
        }
      });

      if (invalidTokens.length > 0) {
        functions.logger.warn('Removing invalid FCM tokens', { invalidTokens });
        // Remove invalid tokens from user documents
        const batch = db.batch();
        const usersSnap = await db
          .collection('users')
          .where('fcmToken', 'in', invalidTokens)
          .get();
        usersSnap.docs.forEach((d) => {
          batch.update(d.ref, { fcmToken: admin.firestore.FieldValue.delete() });
        });
        await batch.commit();
      }
    }
  });

/**
 * HTTP callable: Get check-ins for friends within map bounds.
 */
export const getMapCheckIns = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated.');
  }

  const { neLat, neLon, swLat, swLon } = data as {
    neLat: number;
    neLon: number;
    swLat: number;
    swLon: number;
  };

  const userId = context.auth.uid;

  // Get friend IDs
  const [sentSnap, receivedSnap] = await Promise.all([
    db
      .collection('friends')
      .where('userId', '==', userId)
      .where('status', '==', 'accepted')
      .get(),
    db
      .collection('friends')
      .where('friendId', '==', userId)
      .where('status', '==', 'accepted')
      .get(),
  ]);

  const friendIds: string[] = [];
  sentSnap.docs.forEach((d) => {
    const doc = d.data() as FriendDoc;
    friendIds.push(doc.friendId);
  });
  receivedSnap.docs.forEach((d) => {
    const doc = d.data() as FriendDoc;
    friendIds.push(doc.userId);
  });

  if (friendIds.length === 0) return { checkIns: [] };

  // Fetch check-ins in map bounds for friends
  // Note: Firestore doesn't natively support geo-range queries on two fields.
  // We filter on lat only in the DB query and filter lon in memory.
  const checkInsSnap = await db
    .collection('checkIns')
    .where('userId', 'in', friendIds.slice(0, 30))
    .where('lat', '>=', swLat)
    .where('lat', '<=', neLat)
    .orderBy('lat', 'desc')
    .limit(100)
    .get();

  const checkIns = checkInsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((c: Record<string, unknown>) => {
      const lon = c.lon as number | undefined;
      return lon !== undefined && lon >= swLon && lon <= neLon;
    });

  return { checkIns };
});
