# ZenIn 🧘

A mobile iOS/Android app that lets users broadcast a one-tap emotional check-in ("ZenIn") with optional text and location to a trusted friend network.

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native + Expo (iOS & Android) |
| Language | TypeScript |
| State | Zustand |
| Backend | Firebase (Auth, Firestore, Cloud Functions, FCM) |
| Maps | react-native-maps (Google Maps / Apple MapKit) |
| Location | expo-location |
| Push | expo-notifications + FCM |
| Navigation | React Navigation v6 |

## Project Structure

```
ZynIn/
├── App.tsx                     # App entry point
├── app.json                    # Expo config
├── firebase.json               # Firebase CLI config
├── firestore.rules             # Firestore security rules
├── firestore.indexes.json      # Composite indexes
├── functions/                  # Firebase Cloud Functions (Node.js/TypeScript)
│   └── src/
│       ├── index.ts            # Functions entry point
│       ├── checkIns.ts         # Check-in triggers + map query callable
│       ├── friends.ts          # Friend request triggers
│       ├── notifications.ts    # Scheduled cleanup jobs
│       └── presence.ts         # User online presence
└── src/
    ├── config/
    │   └── firebase.ts         # Firebase SDK initialization
    ├── constants/              # App-wide constants (Zen types, colors, etc.)
    ├── hooks/                  # Custom React hooks
    ├── navigation/             # React Navigation navigators
    ├── screens/
    │   ├── auth/               # Onboarding, Login, SignUp
    │   └── main/               # Home, Map, CheckIn, Friends, Profile, etc.
    ├── services/               # Firebase read/write logic
    ├── store/                  # Zustand stores
    ├── types/                  # TypeScript interfaces
    └── utils/                  # Pure utility functions (geo, privacy, date)
```

## Getting Started

### 1. Prerequisites

- Node.js 20+
- Expo CLI: `npm install -g expo-cli`
- Firebase project with Firestore, Auth, and Cloud Messaging enabled
- Google Maps API key (for Android/iOS map tiles)

### 2. Environment Variables

```bash
cp .env.example .env
# Edit .env and fill in your Firebase and Google Maps credentials
```

### 3. Install dependencies

```bash
npm install
cd functions && npm install && cd ..
```

### 4. Run the app

```bash
# iOS simulator
npm run ios

# Android emulator
npm run android

# Expo Go (device)
npm start
```

### 5. Deploy Firebase backend

```bash
# Deploy Firestore rules and indexes
firebase deploy --only firestore

# Deploy Cloud Functions
firebase deploy --only functions
```

## MVP Features

| Feature | Status |
|---|---|
| Email/password sign-up & login | ✅ |
| OAuth (Google, Apple) | ✅ |
| Onboarding flow | ✅ |
| Friend invite (by email) | ✅ |
| Accept/decline friend requests | ✅ |
| ZenIn check-in (10 Zen types) | ✅ |
| Optional message (280 chars) | ✅ |
| Location sharing (exact / neighborhood / hidden) | ✅ |
| Check-in expiry | ✅ |
| Friend feed (real-time) | ✅ |
| Map view with friend markers | ✅ |
| Push notifications (FCM) | ✅ |
| In-app notification center | ✅ |
| Privacy settings | ✅ |
| Profile screen | ✅ |

## Privacy & Security

- Location is **only** captured and stored when the user explicitly posts a ZenIn.
- Users choose their location granularity per post: **exact**, **neighborhood** (randomized ~1.5km radius), or **hidden**.
- Firestore security rules enforce that only authenticated users can read/write their own data and only accepted friends can see check-ins.
- All API calls use HTTPS + Firebase Auth JWT tokens.
- Check-ins auto-expire (default 8 hours). Scheduled Cloud Functions clean up stale data.
- GDPR/CCPA: users can delete their account and all data via support.

## Architecture

```
Mobile App (React Native/Expo)
    │
    ├─► Firebase Auth  (sign-up, login, session)
    ├─► Firestore      (users, friends, checkIns, notifications)
    ├─► Cloud Functions (push fan-out, expiry cleanup)
    └─► FCM/APNs       (push notifications)
```

## Running Tests

```bash
npm test               # Run all unit tests
npm run test:coverage  # With coverage report
npm run typecheck      # TypeScript type check
npm run lint           # ESLint
```

## Cloud Functions

| Function | Trigger | Description |
|---|---|---|
| `onCheckInCreated` | Firestore onCreate | Fan-out FCM push to friends |
| `getMapCheckIns` | HTTP callable | Get check-ins within map bounds |
| `onFriendRequestCreated` | Firestore onCreate | Push when a friend request is sent |
| `onFriendRequestUpdated` | Firestore onUpdate | Push when a request is accepted |
| `cleanupOldNotifications` | Scheduled (daily) | Delete notifications > 30 days old |
| `expireCheckIns` | Scheduled (hourly) | Delete expired check-ins |
| `updatePresence` | HTTP callable | Update user's `lastOnline` timestamp |

## Roadmap (Nice-to-Have)

- Group creation and group-scoped ZenIns
- Custom Zen types (user-defined)
- Emoji reactions to ZenIns
- Scheduled ZenIns
- Apple Watch companion app
- AI mood suggestions
- Social discovery ("ZenIns nearby")
