import { Link } from 'react-router';
import { paths } from '../paths';

export function NotFoundPage() {
  return (
    <main className="page">
      <section className="card state-panel">
        <h1>404 — Not found</h1>
        <p>The page or resource you asked for does not exist.</p>
        <Link className="button button-primary" to={paths.courses()}>
          Back to courses
        </Link>
      </section>
    </main>
  );
}
