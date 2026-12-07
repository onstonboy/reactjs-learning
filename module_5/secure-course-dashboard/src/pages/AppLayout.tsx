import {
  Form,
  NavLink,
  Outlet,
  useLoaderData,
  useNavigation,
} from 'react-router';
import type { User } from '../types';

export function AppLayout() {
  const { user } = useLoaderData() as { user: User | null };
  const navigation = useNavigation();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M5</span>Secure Courses
          </div>
          <nav className="nav" aria-label="Main navigation">
            <NavLink to="/courses">Courses</NavLink>
            {user?.role === 'admin' ? (
              <NavLink to="/admin">Admin</NavLink>
            ) : null}
          </nav>
          <div className="nav">
            {user ? (
              <span className="user-chip">
                {user.name} ·{' '}
                <span className={`badge badge-${user.role}`}>{user.role}</span>
              </span>
            ) : null}
            <Form method="post" action="/logout">
              <button type="submit">Logout</button>
            </Form>
          </div>
        </div>
      </header>
      {navigation.state !== 'idle' ? (
        <div className="notice" role="status">
          Loading route…
        </div>
      ) : null}
      <Outlet />
    </div>
  );
}
