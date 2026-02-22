/**
 * Cloud Functions – Friend request triggers.
 *
 * onFriendRequestCreated: Send a push notification when a friend request is sent.
 * onFriendRequestAccepted: Notify the original sender when their request is accepted.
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

async function sendPushToUser(
  userId: string,
  title: string,
  body: string,
  data: Record<string, string>
): Promise<void> {
  const userSnap = await db.collection('users').doc(userId).get();
  if (!userSnap.exists) return;
  const user = userSnap.data() as UserDoc;
  if (!user.fcmToken) return;

  await messaging
    .send({
      token: user.fcmToken,
      notification: { title, body },
      data,
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } },
    })
    .catch((err) => {
      functions.logger.warn('Push failed', { userId, error: err });
    });
}

/**
 * Triggered when a new friend request document is created (status=pending).
 */
export const onFriendRequestCreated = functions.firestore
  .document('friends/{requestId}')
  .onCreate(async (snap, context) => {
    const request = snap.data() as FriendDoc;
    if (request.status !== 'pending') return;

    const { requestId } = context.params;

    // Get sender name
    const senderSnap = await db.collection('users').doc(request.userId).get();
    if (!senderSnap.exists) return;
    const sender = senderSnap.data() as UserDoc;

    // Create in-app notification for the recipient
    await db.collection('notifications').add({
      toUserId: request.friendId,
      fromUserId: request.userId,
      type: 'friend_request',
      refId: requestId,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Send push
    await sendPushToUser(
      request.friendId,
      'New Friend Request',
      `${sender.name} wants to connect with you on ZenIn`,
      { type: 'friend_request', requestId }
    );
  });

/**
 * Triggered when a friend request's status changes (accepted/declined).
 */
export const onFriendRequestUpdated = functions.firestore
  .document('friends/{requestId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as FriendDoc;
    const after = change.after.data() as FriendDoc;

    // Only handle when newly accepted
    if (before.status === after.status || after.status !== 'accepted') return;

    const { requestId } = context.params;

    // Get acceptor name
    const acceptorSnap = await db.collection('users').doc(after.friendId).get();
    if (!acceptorSnap.exists) return;
    const acceptor = acceptorSnap.data() as UserDoc;

    // Notify the original requester
    await db.collection('notifications').add({
      toUserId: after.userId,
      fromUserId: after.friendId,
      type: 'friend_accepted',
      refId: requestId,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await sendPushToUser(
      after.userId,
      'Friend Request Accepted',
      `${acceptor.name} accepted your ZenIn request!`,
      { type: 'friend_accepted', requestId }
    );
  });
