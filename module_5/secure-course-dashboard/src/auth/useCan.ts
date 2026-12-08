import type { Course } from '../types';
import type { Permission } from './permissions';
import { can } from './permissions';
import { useAuth } from './AuthProvider';

export function useCan(permission: Permission, resource?: Course): boolean {
  const { state } = useAuth();
  const user = state.status === 'authenticated' ? state.user : null;
  return can(user, permission, resource);
}
