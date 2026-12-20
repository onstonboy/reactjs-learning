/**
 * Prevents open-redirect attacks on ?next=...
 * Only allows relative internal paths like "/trips" or "/trips/trip-1".
 */
export function getSafeRedirectPath(
  nextParam: string | null | undefined,
  fallback = "/trips",
): string {
  if (!nextParam) return fallback;
  const trimmed = nextParam.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}
