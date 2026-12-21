import { Outlet } from 'react-router';

export function CatalogPage() {
  return (
    <section className="catalog-layout">
      <div className="catalog-list-pane">
        <h1>Character Catalog</h1>
        <p>Catalog list, search, and pagination will be added in Step 3b.</p>
      </div>
      <Outlet />
    </section>
  );
}
