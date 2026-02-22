/**
 * Cloud Functions – Notification management.
 *
 * cleanupOldNotifications: Scheduled function to delete notifications older
 *                          than 30 days to keep the collection lean.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * Runs daily to purge notifications older than 30 days.
 */
export const cleanupOldNotifications = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async () => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);
    const cutoffTimestamp = admin.firestore.Timestamp.fromDate(cutoff);

    const oldSnap = await db
      .collection('notifications')
      .where('createdAt', '<', cutoffTimestamp)
      .limit(500)
      .get();

    if (oldSnap.empty) {
      functions.logger.info('No old notifications to delete.');
      return;
    }

    const batch = db.batch();
    oldSnap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();

    functions.logger.info(`Deleted ${oldSnap.size} old notifications.`);
  });

/**
 * Runs every hour to expire old check-ins.
 */
export const expireCheckIns = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async () => {
    const now = admin.firestore.Timestamp.now();

    const expiredSnap = await db
      .collection('checkIns')
      .where('expiresAt', '<', now)
      .where('expiresAt', '!=', null)
      .limit(200)
      .get();

    if (expiredSnap.empty) {
      functions.logger.info('No check-ins to expire.');
      return;
    }

    const batch = db.batch();
    expiredSnap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();

    functions.logger.info(`Expired ${expiredSnap.size} check-ins.`);
  });
