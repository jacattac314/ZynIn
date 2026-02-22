/**
 * ZenIn Cloud Functions – entry point.
 *
 * All functions are Firestore-triggered or HTTP-callable.
 * Deploy with: firebase deploy --only functions
 */

import * as admin from 'firebase-admin';

admin.initializeApp();

// Re-export all function groups
export * from './checkIns';
export * from './friends';
export * from './notifications';
export * from './presence';
