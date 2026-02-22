/**
 * Format an ISO timestamp to a relative time string, e.g. "just now", "5m ago".
 */
export function timeAgo(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;

  if (diffMs < 60_000) return 'just now';
  if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`;
  if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`;
  return `${Math.floor(diffMs / 86_400_000)}d ago`;
}

/**
 * Returns true if the check-in has not yet expired.
 */
export function isCheckInActive(expiresAt?: string): boolean {
  if (!expiresAt) return true;
  return new Date(expiresAt).getTime() > Date.now();
}

/**
 * Compute an expiry ISO string given a duration in hours.
 * Passing null means "no expiry" → returns undefined.
 */
export function computeExpiresAt(hours: number | null): string | undefined {
  if (hours === null) return undefined;
  const expiry = new Date(Date.now() + hours * 3_600_000);
  return expiry.toISOString();
}
