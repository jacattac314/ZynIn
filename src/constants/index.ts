export * from './colors';
export * from './zenTypes';

// Check-in expiry options (in hours)
export const EXPIRY_OPTIONS = [
  { label: '1 hour', value: 1 },
  { label: '4 hours', value: 4 },
  { label: '8 hours', value: 8 },
  { label: '24 hours', value: 24 },
  { label: 'Until I clear it', value: null },
] as const;

// Maximum message length for a ZenIn
export const MAX_MESSAGE_LENGTH = 280;

// Neighborhood radius for approximate location (meters)
export const NEIGHBORHOOD_RADIUS_METERS = 1500;

// Refresh interval for friend check-ins (ms)
export const CHECKINS_REFRESH_INTERVAL_MS = 30_000;

// Friend request pagination limit
export const FRIENDS_PAGE_LIMIT = 50;

// Check-ins feed pagination limit
export const CHECKINS_PAGE_LIMIT = 20;
