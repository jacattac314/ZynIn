import * as ExpoNotifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  orderBy,
  onSnapshot,
  Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { AppNotification } from '../types';
import { updateFcmToken } from './auth';

// ─── Expo Notifications setup ─────────────────────────────────────────────────

ExpoNotifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Request push notification permissions and return the Expo push token.
 * Updates the FCM token in Firestore for the current user.
 */
export async function registerForPushNotifications(
  userId: string
): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn('Push notifications require a physical device.');
    return null;
  }

  const { status: existingStatus } = await ExpoNotifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await ExpoNotifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Push notification permission not granted.');
    return null;
  }

  // Android notification channel
  if (Platform.OS === 'android') {
    await ExpoNotifications.setNotificationChannelAsync('default', {
      name: 'ZenIn Notifications',
      importance: ExpoNotifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6C63FF',
    });
  }

  const tokenData = await ExpoNotifications.getExpoPushTokenAsync({
    projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
  });

  const token = tokenData.data;
  await updateFcmToken(userId, token);
  return token;
}

/**
 * Subscribe to the local notification events (foreground taps).
 */
export function addNotificationResponseListener(
  handler: (response: ExpoNotifications.NotificationResponse) => void
): ExpoNotifications.Subscription {
  return ExpoNotifications.addNotificationResponseReceivedListener(handler);
}

// ─── Firestore notifications ──────────────────────────────────────────────────

function docToNotification(
  id: string,
  data: Record<string, unknown>
): AppNotification {
  return {
    id,
    toUserId: data.toUserId as string,
    fromUserId: data.fromUserId as string,
    type: data.type as AppNotification['type'],
    refId: data.refId as string | undefined,
    read: data.read as boolean,
    createdAt:
      (data.createdAt as Timestamp)?.toDate?.()?.toISOString() ??
      new Date().toISOString(),
  };
}

/**
 * Fetch all notifications for the current user.
 */
export async function fetchNotifications(
  userId: string
): Promise<AppNotification[]> {
  const snap = await getDocs(
    query(
      collection(db, 'notifications'),
      where('toUserId', '==', userId),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map((d) => docToNotification(d.id, d.data()));
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', notificationId), { read: true });
}

/**
 * Subscribe to real-time notifications for a user.
 */
export function subscribeToNotifications(
  userId: string,
  onUpdate: (notifications: AppNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'notifications'),
    where('toUserId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snap) => {
    onUpdate(snap.docs.map((d) => docToNotification(d.id, d.data())));
  });
}
