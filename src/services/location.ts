import * as ExpoLocation from 'expo-location';
import { Coordinates, LocationPermissionStatus } from '../types';

/**
 * Request foreground location permission.
 * Returns whether it was granted and if the user can be asked again.
 */
export async function requestLocationPermission(): Promise<LocationPermissionStatus> {
  const { status, canAskAgain } =
    await ExpoLocation.requestForegroundPermissionsAsync();
  return {
    granted: status === ExpoLocation.PermissionStatus.GRANTED,
    canAskAgain,
  };
}

/**
 * Check the current location permission status without prompting.
 */
export async function getLocationPermissionStatus(): Promise<LocationPermissionStatus> {
  const { status, canAskAgain } =
    await ExpoLocation.getForegroundPermissionsAsync();
  return {
    granted: status === ExpoLocation.PermissionStatus.GRANTED,
    canAskAgain,
  };
}

/**
 * Get the device's current coordinates.
 * Returns null if permission is not granted or on failure.
 */
export async function getCurrentLocation(): Promise<Coordinates | null> {
  const { granted } = await getLocationPermissionStatus();
  if (!granted) return null;

  try {
    const position = await ExpoLocation.getCurrentPositionAsync({
      accuracy: ExpoLocation.Accuracy.Balanced,
    });
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch (err) {
    console.error('Failed to get current location:', err);
    return null;
  }
}

/**
 * Reverse-geocode coordinates to a human-readable address string.
 */
export async function reverseGeocode(coords: Coordinates): Promise<string> {
  try {
    const [result] = await ExpoLocation.reverseGeocodeAsync({
      latitude: coords.latitude,
      longitude: coords.longitude,
    });
    if (!result) return 'Unknown location';
    const parts = [result.name, result.city, result.region].filter(Boolean);
    return parts.join(', ');
  } catch {
    return 'Unknown location';
  }
}
