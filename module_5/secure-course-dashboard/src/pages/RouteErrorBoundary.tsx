import { isRouteErrorResponse, useNavigate, useRouteError } from 'react-router';
import { ForbiddenPage } from './ForbiddenPage';
import { NotFoundPage } from './NotFoundPage';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFoundPage />;
    if (error.status === 403) return <ForbiddenPage />;
  }

  let title = 'Something went wrong';
  let message = 'An unexpected error occurred while loading this route.';
  if (isRouteErrorResponse(error)) {
    if (error.status === 500) {
      title = 'Server error';
      message = 'The server could not complete this request. Please try again.';
    } else if (typeof error.data === 'string') {
      message = error.data;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <main className="page">
      <section className="card state-panel">
        <h1>{title}</h1>
        <p>{message}</p>
        <button
          type="button"
          className="button-primary"
          onClick={() => navigate(0)}
        >
          Try again
        </button>
      </section>
    </main>
  );
}
