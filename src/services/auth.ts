import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential,
  OAuthProvider,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User, AuthProvider } from '../types';

// ─── Firestore helpers ────────────────────────────────────────────────────────

async function fetchUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as User;
}

async function createUserDocument(
  uid: string,
  name: string,
  email: string,
  authProvider: AuthProvider,
  avatarUrl?: string
): Promise<User> {
  const user: User = {
    id: uid,
    name,
    email,
    authProvider,
    avatarUrl: avatarUrl ?? undefined,
    createdAt: new Date().toISOString(),
    privacySetting: 'friends_only',
  };
  await setDoc(doc(db, 'users', uid), {
    ...user,
    createdAt: serverTimestamp(),
  });
  return user;
}

// ─── Auth actions ─────────────────────────────────────────────────────────────

export async function signUpWithEmail(
  email: string,
  password: string,
  name: string
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  return createUserDocument(credential.user.uid, name, email, 'email');
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const profile = await fetchUserProfile(credential.user.uid);
  if (!profile) {
    // Edge case: Firestore doc missing → recreate
    return createUserDocument(
      credential.user.uid,
      credential.user.displayName ?? 'User',
      email,
      'email'
    );
  }
  return profile;
}

export async function signInWithGoogle(idToken: string): Promise<User> {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, googleCredential);
  const fbUser: FirebaseUser = result.user;

  const existing = await fetchUserProfile(fbUser.uid);
  if (existing) {
    await updateDoc(doc(db, 'users', fbUser.uid), {
      lastOnline: serverTimestamp(),
    });
    return existing;
  }

  return createUserDocument(
    fbUser.uid,
    fbUser.displayName ?? 'User',
    fbUser.email ?? '',
    'google',
    fbUser.photoURL ?? undefined
  );
}

export async function signInWithApple(
  identityToken: string,
  nonce: string
): Promise<User> {
  const appleProvider = new OAuthProvider('apple.com');
  const appleCredential = appleProvider.credential({ idToken: identityToken, rawNonce: nonce });
  const result = await signInWithCredential(auth, appleCredential);
  const fbUser: FirebaseUser = result.user;

  const existing = await fetchUserProfile(fbUser.uid);
  if (existing) return existing;

  return createUserDocument(
    fbUser.uid,
    fbUser.displayName ?? 'ZenIn User',
    fbUser.email ?? '',
    'apple',
    fbUser.photoURL ?? undefined
  );
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Subscribe to auth state changes and resolve the full user profile.
 * Returns an unsubscribe function.
 */
export function onAuthStateChange(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    const profile = await fetchUserProfile(fbUser.uid);
    callback(profile);
  });
}

/**
 * Update a user's FCM push token in Firestore.
 */
export async function updateFcmToken(
  userId: string,
  token: string
): Promise<void> {
  await updateDoc(doc(db, 'users', userId), { fcmToken: token });
}
