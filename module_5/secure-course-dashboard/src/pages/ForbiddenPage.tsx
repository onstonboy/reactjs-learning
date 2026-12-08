import { Link } from 'react-router';
import { paths } from '../paths';

export function ForbiddenPage() {
  return (
    <main className="page">
      <section className="card state-panel">
        <h1>403 — Forbidden</h1>
        <p>
          You are signed in, but you do not have permission to see this page.
        </p>
        <Link className="button button-primary" to={paths.courses()}>
          Back to courses
        </Link>
      </section>
    </main>
  );
}
