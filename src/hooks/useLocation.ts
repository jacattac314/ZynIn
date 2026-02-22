import { useState, useCallback } from 'react';
import { Coordinates, LocationPermissionStatus } from '../types';
import {
  requestLocationPermission,
  getLocationPermissionStatus,
  getCurrentLocation,
} from '../services/location';

interface UseLocationReturn {
  coordinates: Coordinates | null;
  permissionStatus: LocationPermissionStatus | null;
  isLoading: boolean;
  error: string | null;
  requestPermission: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

export function useLocation(): UseLocationReturn {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<LocationPermissionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const status = await requestLocationPermission();
    setPermissionStatus(status);
    if (status.granted) {
      await refresh();
    }
    return status.granted;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const perm = await getLocationPermissionStatus();
      setPermissionStatus(perm);
      if (perm.granted) {
        const coords = await getCurrentLocation();
        setCoordinates(coords);
      }
    } catch (err) {
      setError('Unable to get your location. Please try again.');
      console.error('useLocation error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { coordinates, permissionStatus, isLoading, error, requestPermission, refresh };
}
