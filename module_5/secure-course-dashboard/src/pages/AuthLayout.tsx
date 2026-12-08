import { Outlet } from 'react-router';

export function AuthLayout() {
  return (
    <main className="login-page">
      <Outlet />
    </main>
  );
}
