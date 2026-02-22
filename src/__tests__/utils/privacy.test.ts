import { sanitizeCheckInLocation, locationTypeLabel, checkInToCoordinates } from '../../utils/privacy';
import { CheckIn } from '../../types';

const baseCheckIn = {
  userId: 'user1',
  zenTypeId: 'happy',
  locationType: 'exact' as const,
  privacy: 'friends_only' as const,
};

describe('sanitizeCheckInLocation', () => {
  it('returns coordinates unchanged for exact location type', () => {
    const checkIn = { ...baseCheckIn, lat: 38.627, lon: -90.1994, locationType: 'exact' as const };
    const result = sanitizeCheckInLocation(checkIn);
    expect(result.lat).toBe(38.627);
    expect(result.lon).toBe(-90.1994);
  });

  it('strips coordinates for hidden location type', () => {
    const checkIn = { ...baseCheckIn, lat: 38.627, lon: -90.1994, locationType: 'hidden' as const };
    const result = sanitizeCheckInLocation(checkIn);
    expect(result.lat).toBeUndefined();
    expect(result.lon).toBeUndefined();
  });

  it('returns approximate (different) coordinates for neighborhood type', () => {
    const checkIn = { ...baseCheckIn, lat: 38.627, lon: -90.1994, locationType: 'neighborhood' as const };
    const result = sanitizeCheckInLocation(checkIn);
    expect(result.lat).toBeDefined();
    expect(result.lon).toBeDefined();
    // The approximated coordinates should differ from the original
    const isDifferent = result.lat !== checkIn.lat || result.lon !== checkIn.lon;
    expect(isDifferent).toBe(true);
  });

  it('handles missing coordinates for neighborhood type gracefully', () => {
    const checkIn = { ...baseCheckIn, locationType: 'neighborhood' as const };
    const result = sanitizeCheckInLocation(checkIn);
    expect(result.lat).toBeUndefined();
    expect(result.lon).toBeUndefined();
  });
});

describe('locationTypeLabel', () => {
  it('returns correct labels', () => {
    expect(locationTypeLabel('exact')).toBe('Exact location');
    expect(locationTypeLabel('neighborhood')).toBe('Neighborhood');
    expect(locationTypeLabel('hidden')).toBe('Location hidden');
  });
});

describe('checkInToCoordinates', () => {
  it('returns coordinates when both lat and lon are present', () => {
    const checkIn = {
      id: '1',
      userId: 'u1',
      zenTypeId: 'happy',
      locationType: 'exact' as const,
      privacy: 'friends_only' as const,
      timestamp: new Date().toISOString(),
      lat: 38.627,
      lon: -90.1994,
    } as CheckIn;
    const coords = checkInToCoordinates(checkIn);
    expect(coords).toEqual({ latitude: 38.627, longitude: -90.1994 });
  });

  it('returns null when coordinates are missing', () => {
    const checkIn = {
      id: '1',
      userId: 'u1',
      zenTypeId: 'happy',
      locationType: 'hidden' as const,
      privacy: 'friends_only' as const,
      timestamp: new Date().toISOString(),
    } as CheckIn;
    expect(checkInToCoordinates(checkIn)).toBeNull();
  });
});
