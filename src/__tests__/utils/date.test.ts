import { timeAgo, isCheckInActive, computeExpiresAt } from '../../utils/date';

describe('timeAgo', () => {
  it('returns "just now" for very recent timestamps', () => {
    const recent = new Date(Date.now() - 10_000).toISOString();
    expect(timeAgo(recent)).toBe('just now');
  });

  it('returns minutes for timestamps < 1 hour ago', () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60_000).toISOString();
    expect(timeAgo(fiveMinAgo)).toBe('5m ago');
  });

  it('returns hours for timestamps < 1 day ago', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 3_600_000).toISOString();
    expect(timeAgo(twoHoursAgo)).toBe('2h ago');
  });

  it('returns days for timestamps >= 1 day ago', () => {
    const twoDaysAgo = new Date(Date.now() - 2 * 86_400_000).toISOString();
    expect(timeAgo(twoDaysAgo)).toBe('2d ago');
  });
});

describe('isCheckInActive', () => {
  it('returns true when no expiresAt', () => {
    expect(isCheckInActive(undefined)).toBe(true);
  });

  it('returns true for future expiry', () => {
    const future = new Date(Date.now() + 3_600_000).toISOString();
    expect(isCheckInActive(future)).toBe(true);
  });

  it('returns false for past expiry', () => {
    const past = new Date(Date.now() - 3_600_000).toISOString();
    expect(isCheckInActive(past)).toBe(false);
  });
});

describe('computeExpiresAt', () => {
  it('returns undefined for null (no expiry)', () => {
    expect(computeExpiresAt(null)).toBeUndefined();
  });

  it('returns an ISO string approximately N hours in the future', () => {
    const hours = 4;
    const result = computeExpiresAt(hours);
    expect(result).toBeDefined();
    const diff = new Date(result!).getTime() - Date.now();
    // Allow ±5 seconds tolerance
    expect(diff).toBeGreaterThan(hours * 3_600_000 - 5000);
    expect(diff).toBeLessThan(hours * 3_600_000 + 5000);
  });
});
