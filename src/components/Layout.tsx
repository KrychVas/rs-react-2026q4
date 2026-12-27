import { Link, NavLink, Outlet } from 'react-router';
import { selectCartTotalCount, useCartStore } from '../store/cartStore.ts';
import { CartSummary } from './CartSummary.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export function Layout() {
  const totalCount = useCartStore(selectCartTotalCount);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link">
            Mini-shop
          </Link>

          <nav className="site-nav" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Catalog
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Cart ({totalCount})
            </NavLink>
          </nav>

          <div className="header-controls">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <CartSummary />
    </div>
  );
}
