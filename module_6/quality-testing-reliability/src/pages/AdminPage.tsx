import { Link } from 'react-router';
import AdminPanel from '../components/AdminPanel';

export function AdminPage() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="brand-mark">M6</span>Quality & Reliability
          </div>
        </div>
      </header>
      <main className="page">
        <AdminPanel />
        <p>
          <Link to="/">Back to directory</Link>
        </p>
      </main>
    </div>
  );
}
