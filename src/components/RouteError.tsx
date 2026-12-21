import { isRouteErrorResponse, Link, useLocation, useRouteError } from 'react-router';

interface RouteErrorProps {
  isDetailPane?: boolean;
}

export function RouteError({ isDetailPane = false }: RouteErrorProps) {
  const error = useRouteError();
  const { search } = useLocation();

  let title = 'Something went wrong';
  let message = 'An unexpected error occurred while loading data.';

  if (isRouteErrorResponse(error)) {
    title = `${error.status} — ${error.statusText || 'Error'}`;
    if (typeof error.data === 'string' && error.data) {
      message = error.data;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  if (isDetailPane) {
    return (
      <aside className="detail-pane" aria-label="Character details error">
        <div className="detail-header">
          <h2>{title}</h2>
          <Link to={`/${search}`} className="button-link">
            Close
          </Link>
        </div>
        <p className="error-message" role="alert">
          {message}
        </p>
      </aside>
    );
  }

  return (
    <section className="page-section">
      <h1>{title}</h1>
      <p className="error-message" role="alert">
        {message}
      </p>
      <Link to="/?page=1" className="button-link">
        Back to Catalog
      </Link>
    </section>
  );
}
