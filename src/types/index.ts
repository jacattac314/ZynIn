// ─── Core Domain Types ────────────────────────────────────────────────────────

export type AuthProvider = 'email' | 'google' | 'facebook' | 'apple';

export type PrivacySetting = 'friends_only' | 'close_friends' | 'nobody';

export type LocationType = 'exact' | 'neighborhood' | 'hidden';

export type FriendStatus = 'pending' | 'accepted' | 'declined';

export type NotificationType = 'zen_in' | 'friend_request' | 'friend_accepted';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  authProvider: AuthProvider;
  avatarUrl?: string;
  createdAt: string;
  lastOnline?: string;
  privacySetting: PrivacySetting;
  fcmToken?: string;
}

export type UserProfile = Pick<User, 'id' | 'name' | 'avatarUrl' | 'lastOnline'>;

// ─── Zen Types ────────────────────────────────────────────────────────────────

export interface ZenType {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

// ─── Check-In ─────────────────────────────────────────────────────────────────

export interface CheckIn {
  id: string;
  userId: string;
  userProfile?: UserProfile;
  zenTypeId: string;
  zenType?: ZenType;
  message?: string;
  lat?: number;
  lon?: number;
  locationType: LocationType;
  timestamp: string;
  expiresAt?: string;
  privacy: PrivacySetting;
}

export interface CreateCheckInPayload {
  zenTypeId: string;
  message?: string;
  lat?: number;
  lon?: number;
  locationType: LocationType;
  expiresInHours?: number;
}

// ─── Friend ───────────────────────────────────────────────────────────────────

export interface FriendRequest {
  id: string;
  userId: string;
  friendId: string;
  status: FriendStatus;
  createdAt: string;
  userProfile?: UserProfile;
}

export interface Friend extends UserProfile {
  friendshipId: string;
  latestCheckIn?: CheckIn;
  isOnline?: boolean;
}

// ─── Notification ─────────────────────────────────────────────────────────────

export interface AppNotification {
  id: string;
  toUserId: string;
  fromUserId: string;
  fromUserProfile?: UserProfile;
  type: NotificationType;
  refId?: string;
  read: boolean;
  createdAt: string;
}

// ─── Navigation ───────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  SignUp: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Map: undefined;
  CheckIn: undefined;
  Friends: undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  MainTabs: undefined;
  FriendProfile: { userId: string };
  CheckInDetail: { checkInId: string };
  AddFriend: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Notifications: undefined;
};

// ─── Location ─────────────────────────────────────────────────────────────────

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationPermissionStatus {
  granted: boolean;
  canAskAgain: boolean;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  hasMore: boolean;
  cursor?: string;
}
