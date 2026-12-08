import type { ReactNode } from 'react';
import type { Course } from '../types';
import type { Permission } from './permissions';
import { useCan } from './useCan';

export function Can({
  permission,
  resource,
  children,
}: {
  permission: Permission;
  resource?: Course;
  children: ReactNode;
}) {
  const allowed = useCan(permission, resource);
  if (!allowed) return null;
  return <>{children}</>;
}
