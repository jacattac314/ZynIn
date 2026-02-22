import { CheckIn, LocationType, Coordinates } from '../types';
import { approximateCoordinates } from './geo';

/**
 * Sanitise a check-in's coordinates based on its `locationType`.
 * - exact     → return as-is
 * - neighborhood → apply random jitter before storing / displaying
 * - hidden    → strip coordinates entirely
 */
export function sanitizeCheckInLocation(
  checkIn: Omit<CheckIn, 'id' | 'timestamp'>
): Omit<CheckIn, 'id' | 'timestamp'> {
  if (checkIn.locationType === 'hidden') {
    const { lat: _lat, lon: _lon, ...rest } = checkIn;
    return { ...rest, lat: undefined, lon: undefined };
  }

  if (
    checkIn.locationType === 'neighborhood' &&
    checkIn.lat !== undefined &&
    checkIn.lon !== undefined
  ) {
    const approx = approximateCoordinates({
      latitude: checkIn.lat,
      longitude: checkIn.lon,
    });
    return { ...checkIn, lat: approx.latitude, lon: approx.longitude };
  }

  return checkIn;
}

/**
 * Determine whether a given location type reveals specific coordinates.
 */
export function locationTypeRevealsCoords(type: LocationType): boolean {
  return type === 'exact' || type === 'neighborhood';
}

/**
 * Build a user-friendly label for the chosen location sharing mode.
 */
export function locationTypeLabel(type: LocationType): string {
  switch (type) {
    case 'exact':
      return 'Exact location';
    case 'neighborhood':
      return 'Neighborhood';
    case 'hidden':
      return 'Location hidden';
  }
}

/**
 * Convert a Firestore-stored check-in lat/lon to Coordinates, if present.
 */
export function checkInToCoordinates(checkIn: CheckIn): Coordinates | null {
  if (checkIn.lat === undefined || checkIn.lon === undefined) return null;
  return { latitude: checkIn.lat, longitude: checkIn.lon };
}
