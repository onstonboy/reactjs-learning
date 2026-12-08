import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { useCan } from '../auth/useCan';
import { useAuth } from '../auth/AuthProvider';
import { paths } from '../paths';
import { useNavigation } from 'react-router';

export function AppLayout() {
  const { state, logout } = useAuth();
  const canManageUsers = useCan('user:manage');
  const navigation = useNavigation();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const user = state.status === 'authenticated' ? state.user : null;

  const isNavigating = navigation.state !== 'idle';

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    navigate(paths.login(), { replace: true });
  }

  return (
    <div className="app-shell">
      {isNavigating ? (
        <div className="progress-bar" role="status" aria-label="Loading" />
      ) : null}
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M5</span>Secure Courses
          </div>
          <nav className="nav" aria-label="Main navigation">
            <NavLink to={paths.home()} end>
              Home
            </NavLink>
            <NavLink to={paths.courses()}>Courses</NavLink>
            {canManageUsers ? (
              <NavLink to={paths.admin()}>Admin</NavLink>
            ) : null}
          </nav>
          <div className="nav">
            {user ? (
              <span className="user-chip">
                {user.name} ·{' '}
                <span className={`badge badge-${user.role}`}>{user.role}</span>
              </span>
            ) : null}
            <button type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Logout'}
            </button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
