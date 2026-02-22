/**
 * Cloud Functions – User presence tracking.
 *
 * Uses Firebase Realtime Database `/.info/connected` to track online status
 * and mirrors last_online to Firestore for friend-visible presence indicators.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * HTTP callable: Update user's last_online timestamp.
 * Called by the client on app foreground.
 */
export const updatePresence = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be authenticated.');
  }

  await db.collection('users').doc(context.auth.uid).update({
    lastOnline: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true };
});
