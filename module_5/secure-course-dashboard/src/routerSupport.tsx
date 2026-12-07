import { redirect } from 'react-router';
import { consumeSessionExpiredFlag, getCurrentUser } from './api/authApi';
import { can } from './auth/permissions';
import type { Permission } from './auth/permissions';
import type { CourseFilters, User } from './types';

export async function requireUser(request: Request): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    const url = new URL(request.url);
    const next = `${url.pathname}${url.search}`;
    const reason = consumeSessionExpiredFlag() ? '&reason=expired' : '';
    throw redirect(`/login?next=${encodeURIComponent(next)}${reason}`);
  }
  return user;
}

export async function requirePermission(
  request: Request,
  permission: Permission,
): Promise<User> {
  const user = await requireUser(request);
  if (!can(user, permission)) {
    throw new Response('You do not have permission to access this page.', {
      status: 403,
    });
  }
  return user;
}

export function parseCourseFilters(request: Request): CourseFilters {
  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const page = Number(url.searchParams.get('page') ?? '1');
  return {
    q: url.searchParams.get('q') ?? '',
    status:
      status === 'draft' || status === 'published' || status === 'archived'
        ? status
        : 'all',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}
