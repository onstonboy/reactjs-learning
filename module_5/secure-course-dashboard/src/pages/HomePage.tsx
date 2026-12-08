import { Link } from 'react-router';
import { paths } from '../paths';

export function HomePage() {
  return (
    <main className="page">
      <div className="page-header">
        <div>
          <h1>Course Management Dashboard</h1>
          <p>Secure multi-page app with React Router, auth and permissions.</p>
        </div>
        <Link className="button button-primary" to={paths.courses()}>
          Browse courses
        </Link>
      </div>
    </main>
  );
}
