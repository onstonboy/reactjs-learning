import type { Course, User } from '../types';

export type Permission =
  'course:create' | 'course:update' | 'course:delete' | 'admin:access';

export function can(
  user: User | null,
  permission: Permission,
  course?: Course,
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'instructor') {
    if (permission === 'course:create') return true;
    if (permission === 'course:update') return course?.ownerId === user.id;
    return false;
  }
  return false;
}

export function getSafeRedirect(
  value: FormDataEntryValue | null,
  fallback = '/courses',
) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    value.startsWith('//')
  )
    return fallback;
  return value;
}
