import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteErrorBoundary() {
  const error = useRouteError();
  let title = 'Something went wrong';
  let message = 'An unexpected error occurred while loading this route.';

  if (isRouteErrorResponse(error)) {
    if (error.status === 401) {
      title = 'Session expired';
      message = 'Please sign in again.';
    } else if (error.status === 403) {
      title = 'Forbidden';
      message =
        'You are signed in, but you do not have permission for this resource.';
    } else if (error.status === 404) {
      title = 'Not found';
      message = 'The page or resource does not exist.';
    } else {
      message = typeof error.data === 'string' ? error.data : message;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <main className="page">
      <section className="card state-panel">
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="actions">
          <Link className="button button-primary" to="/courses">
            Back to courses
          </Link>
          <Link className="button button-ghost" to="/login">
            Sign in
          </Link>
        </div>
      </section>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main className="page">
      <section className="card state-panel">
        <h1>404 — Not found</h1>
        <p>This URL does not match a course route.</p>
        <Link className="button button-primary" to="/courses">
          Back to courses
        </Link>
      </section>
    </main>
  );
}
