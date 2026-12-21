import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="page-section">
      <h1>404 — Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/?page=1" className="button-link">
        Back to Catalog
      </Link>
    </section>
  );
}
