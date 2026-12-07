import DOMPurify from 'dompurify';

export function sanitizeHtml(value: string) {
  return DOMPurify.sanitize(value, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'iframe', 'object', 'embed'],
  });
}

export function getSafeUrl(value: string): string | null {
  if (!value.trim() || value.trim().startsWith('//')) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function getSafeRedirectPath(
  value: string | null,
  fallback = '/courses',
) {
  if (!value || !value.startsWith('/') || value.startsWith('//'))
    return fallback;
  return value;
}
