import { Coordinates } from '../types';
import { NEIGHBORHOOD_RADIUS_METERS } from '../constants';

/**
 * Add random jitter to coordinates to obscure the exact location.
 * Returns a point within `radiusMeters` of the original.
 */
export function approximateCoordinates(
  coords: Coordinates,
  radiusMeters = NEIGHBORHOOD_RADIUS_METERS
): Coordinates {
  // Degrees latitude per meter
  const latDegPerMeter = 1 / 111320;
  // Degrees longitude per meter (varies with latitude)
  const lonDegPerMeter = 1 / (111320 * Math.cos((coords.latitude * Math.PI) / 180));

  // Random offset within the radius
  const angle = Math.random() * 2 * Math.PI;
  const distance = Math.random() * radiusMeters;

  return {
    latitude: coords.latitude + distance * latDegPerMeter * Math.cos(angle),
    longitude: coords.longitude + distance * lonDegPerMeter * Math.sin(angle),
  };
}

/**
 * Calculate the distance (in meters) between two coordinates using
 * the Haversine formula.
 */
export function haversineDistance(a: Coordinates, b: Coordinates): number {
  const R = 6371000; // Earth radius in meters
  const φ1 = (a.latitude * Math.PI) / 180;
  const φ2 = (b.latitude * Math.PI) / 180;
  const Δφ = ((b.latitude - a.latitude) * Math.PI) / 180;
  const Δλ = ((b.longitude - a.longitude) * Math.PI) / 180;

  const ha =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(ha), Math.sqrt(1 - ha));
  return R * c;
}

/**
 * Format a distance in a human-readable way.
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m away`;
  }
  return `${(meters / 1000).toFixed(1)}km away`;
}

/**
 * Compute a simple geohash prefix (first 5 chars) for quick proximity queries.
 * Not a full geohash library – sufficient for basic Firestore range queries.
 */
export function toGeohashPrefix(lat: number, lon: number, precision = 5): string {
  const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
  let minLat = -90, maxLat = 90;
  let minLon = -180, maxLon = 180;
  let hash = '';
  let bits = 0, bitCount = 0;
  let isLon = true;

  while (hash.length < precision) {
    if (isLon) {
      const midLon = (minLon + maxLon) / 2;
      if (lon >= midLon) {
        bits = (bits << 1) | 1;
        minLon = midLon;
      } else {
        bits <<= 1;
        maxLon = midLon;
      }
    } else {
      const midLat = (minLat + maxLat) / 2;
      if (lat >= midLat) {
        bits = (bits << 1) | 1;
        minLat = midLat;
      } else {
        bits <<= 1;
        maxLat = midLat;
      }
    }
    isLon = !isLon;
    bitCount++;
    if (bitCount === 5) {
      hash += BASE32[bits];
      bits = 0;
      bitCount = 0;
    }
  }
  return hash;
}
