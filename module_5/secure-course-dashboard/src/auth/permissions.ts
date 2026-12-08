import type { Course, Role, User } from '../types';

export type Permission =
  | 'course:create'
  | 'course:update'
  | 'course:delete'
  | 'course:publish'
  | 'user:manage';

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    'course:create',
    'course:update',
    'course:delete',
    'course:publish',
    'user:manage',
  ],
  instructor: [
    'course:create',
    'course:update',
    'course:delete',
    'course:publish',
  ],
  student: [],
};

export function can(
  user: User | null,
  permission: Permission,
  resource?: Course,
): boolean {
  if (!user) return false;
  if (!ROLE_PERMISSIONS[user.role].includes(permission)) return false;
  if (!resource) return true;
  if (user.role === 'admin') {
    if (permission === 'course:delete' && resource.status === 'published')
      return false;
    return true;
  }
  if (user.role === 'instructor') {
    if (resource.instructorId !== user.id) return false;
    if (permission === 'course:delete' && resource.status === 'published')
      return false;
    return true;
  }
  return false;
}
