import { Navigate, Outlet, useLocation } from 'react-router';
import { paths } from '../paths';
import { useAuth } from './AuthProvider';

export function RequireAuth() {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'unauthenticated') {
    const redirectTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`${paths.login()}?redirectTo=${encodeURIComponent(redirectTo)}`}
        replace
      />
    );
  }
  return <Outlet />;
}
