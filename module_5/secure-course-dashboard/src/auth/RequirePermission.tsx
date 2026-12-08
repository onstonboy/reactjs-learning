import { Outlet } from 'react-router';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import type { Permission } from './permissions';
import { useCan } from './useCan';

export function RequirePermission({ permission }: { permission: Permission }) {
  const allowed = useCan(permission);
  if (!allowed) return <ForbiddenPage />;
  return <Outlet />;
}
