import { paths } from '../paths';

export function getSafeRedirect(
  value: string | null | undefined,
  fallback: string = paths.courses(),
): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\')
  ) {
    return fallback;
  }
  return value;
}
