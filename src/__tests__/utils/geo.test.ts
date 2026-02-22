import { approximateCoordinates, haversineDistance, toGeohashPrefix } from '../../utils/geo';

describe('approximateCoordinates', () => {
  it('returns coordinates within the specified radius', () => {
    const origin = { latitude: 38.627, longitude: -90.1994 };
    const radiusMeters = 1500;

    // Run multiple times to account for randomness
    for (let i = 0; i < 20; i++) {
      const approx = approximateCoordinates(origin, radiusMeters);
      const dist = haversineDistance(origin, approx);
      expect(dist).toBeLessThanOrEqual(radiusMeters);
    }
  });

  it('does not return the exact same coordinates', () => {
    const origin = { latitude: 37.7749, longitude: -122.4194 };
    const approx = approximateCoordinates(origin);
    // There's a tiny chance of being identical, but practically impossible
    const dist = haversineDistance(origin, approx);
    expect(dist).toBeGreaterThan(0);
  });
});

describe('haversineDistance', () => {
  it('returns 0 for the same coordinates', () => {
    const point = { latitude: 51.5074, longitude: -0.1278 };
    expect(haversineDistance(point, point)).toBe(0);
  });

  it('calculates approximate distance between two known points', () => {
    // Approx distance between London and Paris: ~340 km
    const london = { latitude: 51.5074, longitude: -0.1278 };
    const paris = { latitude: 48.8566, longitude: 2.3522 };
    const dist = haversineDistance(london, paris);
    expect(dist).toBeGreaterThan(330_000);
    expect(dist).toBeLessThan(350_000);
  });
});

describe('toGeohashPrefix', () => {
  it('returns a string of the expected length', () => {
    const hash = toGeohashPrefix(37.7749, -122.4194, 5);
    expect(typeof hash).toBe('string');
    expect(hash).toHaveLength(5);
  });

  it('returns different hashes for different locations', () => {
    const hashA = toGeohashPrefix(37.7749, -122.4194, 5);
    const hashB = toGeohashPrefix(48.8566, 2.3522, 5);
    expect(hashA).not.toBe(hashB);
  });
});
