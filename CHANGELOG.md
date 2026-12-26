# Decision log — Mini-shop (Task 3)

## 2026-12-25 — Core stack decisions (state library, data source, router)

- **Did:** Logged initial architectural decisions for the Mini-shop stack before installing libraries or writing implementation code.
- **Options considered:**
  - State library: Redux Toolkit vs Zustand (criteria: boilerplate, selective subscriptions, immutability, DevTools/persistence, testability, Task 4 pairing; reading: `docs/state-management.md`).
  - Data source: FakeStore API vs local `products.json` (criteria: async lifecycle handling, network reliability, test mocking; reading: `docs/TASK.md`).
  - Router: React Router vs TanStack Router vs no router (criteria: cross-navigation cart persistence, setup cost vs prior familiarity, stack fit; reading: `docs/router.md`).
- **Decision & justification:**
  - **Zustand** — minimal boilerplate, simple selectors for selective subscriptions, lightweight cart persistence, and natural pairing with TanStack Query in Task 4 (keeping store reset between tests in mind).
  - **FakeStore API** — want to practice a real async lifecycle (`loading`/`error`) and stable tests via network mocking/interception rather than static JSON.
  - **React Router** — already familiar from previous tasks, low setup cost, and makes verifying cart persistence across pages natural.
- **Concepts explained:** Framed core stack trade-offs and criteria for state management, async data sourcing, and routing.
- **TODO:** Decide store shape (`products` + `cart`) and selectors, cart persistence approach, `ThemeContext` design + Context-vs-store rationale, component plan, and unit/E2E testing strategy; install `zustand` and `react-router`.

## 2026-12-25 — Store shape, cart persistence, and component architecture

- **Did:** Logged decisions for Zustand store organization, `CartItem` shape, derived selectors, `localStorage` persistence, and initial routes/components sketch.
- **Options considered:**
  - Store organization: single sliced store vs two separate stores (`useProductsStore` and `useCartStore`) (criteria: persistence isolation, selective subscriptions, test resets; reading: `docs/state-management.md`).
  - Cart item shape: `{ productId, quantity }` vs product snapshot fields `{ id, title, price, image, quantity }` (criteria: reload resilience while API loads/fails, data duplication vs cart autonomy).
  - Derived values: stored vs computed via selectors.
  - Cart persistence: `zustand/middleware` (`persist`) vs custom store subscription / custom hook (criteria: sync location, rehydration, malformed JSON handling, testability; reading: `docs/state-management.md`).
- **Decision & justification:**
  - **Two separate stores (`useProductsStore`, `useCartStore`)** — simpler to isolate `persist` to cart only without storing the product catalog in `localStorage`, easier selective subscriptions and test resets.
  - **CartItem snapshot (`{ id, title, price, image, quantity }`)** — after reload the cart immediately renders title, price, and image even if FakeStore API is still loading or fails.
  - **Derived totals & item count via selectors** — avoids state desynchronization.
  - **`zustand/middleware` `persist` with `partialize` (`items` only)** — less custom sync boilerplate and built-in rehydration, with store/`localStorage` reset in `beforeEach` and safe JSON handling in tests.
  - **Routes & components sketch:** `/` (catalog), `/product/:id` (details), `/cart` (cart view); `Layout` (header, theme toggle, cart counter/summary), `ProductList`, `ProductCard`, `CartView` / `CartItemRow`, `ThemeToggle`; fetch on catalog load with loading UI and error retry.
- **Concepts explained:** Store slicing vs separate stores, snapshot vs ID-only cart items, derived selectors, and `persist` rehydration/isolation trade-offs.
- **TODO:** Install `zustand` and `react-router`; implement types + `useCartStore` first; then decide `ThemeContext` vs store rationale (`Feature 6`) and unit/E2E testing strategy before implementing those parts.

## 2026-12-25 — Types and `useCartStore` with `persist`

- **Did:** Created `src/types/shop.ts` (`Product`, `CartItem`, `ProductsStatus`) and `src/store/cartStore.ts` (`useCartStore` with `persist` + `partialize` and derived selectors `selectCartItems`, `selectCartTotalCount`, `selectCartTotalPrice`).
- **Options considered:** Edge-case behavior for duplicate `addItem` calls and `updateQuantity <= 0`, plus selective subscription pattern for the cart counter.
- **Decision & justification:**
  - `addItem` increments `quantity` by 1 if the item already exists (avoids duplicate entries).
  - `updateQuantity(id, quantity)` removes the item when `quantity <= 0` (prevents zero/negative items in the cart).
  - Header counter subscribes via a targeted selector (`selectCartTotalCount`) to support partial updates.
- **Concepts explained:** Zustand `create<T>()(persist(...))` curried TypeScript pattern, `persist` + `partialize`, immutable updates with `set` (and when `get` is needed), and how primitive-returning derived selectors prevent unnecessary re-renders.
- **TODO:** Implement `useProductsStore` + FakeStore API client (`src/api/products.ts`); decide `ThemeContext` vs store rationale (`Feature 6`); build UI routes/components; decide unit & E2E testing strategy.

## 2026-12-25 — FakeStore API client and `useProductsStore`

- **Did:** Created `src/api/products.ts` (`fetchProductsFromApi` with HTTP status check and `isProduct` type guard) and `src/store/productsStore.ts` (`useProductsStore` with `items`, `status`, `error`, `fetchProducts(force?)`, and selectors).
- **Options considered:** How `fetchProducts` handles duplicate in-flight calls and returning to the catalog when data is already loaded.
- **Decision & justification:** Exit early via `get()` when `status === 'loading'` (avoids duplicate requests) or when `!force && status === 'success' && items.length > 0` (avoids redundant refetches on navigation while allowing manual retry/refresh with `force = true`).
- **Concepts explained:** Separating API fetching from store state, `unknown` + type guard (`isProduct`) instead of `any`, `get()` for reading current state in async actions, and `try/catch` error normalization.
- **TODO:** Decide `ThemeContext` design and write Context-vs-store rationale (`Feature 6`); implement `ThemeContext`; build routes and UI components; decide unit & E2E testing strategy.

## 2026-12-25 — `ThemeContext` and Context-vs-store rationale (Feature 5 & Feature 6)

- **Did:** Created `src/context/ThemeContext.tsx` (`ThemeProvider`, `useTheme`, `THEME_STORAGE_KEY`) with `'light'` default, safe `localStorage` persistence, and `data-theme` synchronization on `<html>` inside `useEffect`.
- **Options considered:** Placing theme vs cart in React Context vs Zustand store (criteria: update frequency, breadth of consumers, lack of selective subscriptions in Context; reading: `docs/context-api.md` → _Understanding Context API_); initial theme fallback and DOM attribute approach.
- **Decision & justification:**
  - **Context vs store rationale:** Theme changes rarely (light/dark toggle) and is needed across many components top-down, so React Context fits without extra overhead. Cart updates frequently (quantities, totals, add/remove) and persists to `localStorage`; since Context has no selective subscriptions and re-renders every consumer on value change, cart belongs in a Zustand store with selectors.
  - **Theme details:** Default `'light'`, persist choice in `localStorage` with safe fallback to `'light'` when missing/invalid, and update `data-theme` on `document.documentElement` inside `useEffect`.
- **Concepts explained:** Lazy `useState` initializer (`readInitialTheme`), React 19 `<ThemeContext value={value}>`, `useCallback`/`useMemo` for stable context value, and strict `useTheme()` guard hook.
- **TODO:** Build routes and UI components (`Layout` with header, theme toggle & sticky cart summary/flyout, catalog, product details, cart view); decide unit & E2E testing strategy; write tests and verify coverage.

## 2026-12-25 — Layout, theme styles, sticky `CartSummary`, and React Router shell (Step 4a)

- **Did:** Added light/dark CSS custom properties in `src/index.css`, implemented `ThemeToggle`, `CartSummary`, and `Layout`, and wired React Router routes (`/`, `/product/:id`, `/cart`) in `src/App.tsx` (with `AppRoutes` exported for router-controlled testing) and `src/main.tsx`.
- **Options considered:** Wrapping `BrowserRouter` in `App` while exporting `AppRoutes` separately so components can be tested with `MemoryRouter` while `<App />` works standalone.
- **Decision & justification:** Followed the approved route/component plan — sticky `CartSummary` and header counter live in `Layout` so cart count and totals persist visibly across all routes.
- **Concepts explained:** Lazy `useState` initialization, CSS variables keyed on `:root[data-theme='dark']`, React Router `Outlet` layout routes, and separating `AppRoutes` from `BrowserRouter` for testability.
- **TODO:** Build Step 4b (catalog `ProductList` / `ProductCard` and `/product/:id` details page), Step 4c (`/cart` page), then decide unit & E2E testing strategy.

## 2026-12-25 — Catalog and product details pages (Step 4b)

- **Did:** Implemented `ProductCard`, `ProductList`, `CatalogPage`, and `ProductDetailsPage` (`/product/:id`), wired them into `src/App.tsx`, and added responsive styles in `src/index.css`.
- **Options considered:** Handling direct navigation or reload on `/product/:id` when `useProductsStore.items` is still empty.
- **Decision & justification:** Trigger `fetchProducts()` in `useEffect` when the product isn't loaded yet, render a loading state while fetching, show a retry button on error, and render a "Product not found" fallback with a link back to `/` for missing products or invalid IDs.
- **Concepts explained:** Selective subscriptions in `ProductCard` (`addItem` only) and `ProductDetailsPage` (`selectProductById(id)`), handling `idle`/`loading`/`error`/`success` UI states, and direct-route hydration.
- **TODO:** Build Step 4c (`/cart` page: `CartPage` + `CartItemRow`); decide unit & E2E testing strategy; write tests and verify coverage.

## 2026-12-26 — Shopping cart page (Step 4c)

- **Did:** Implemented `CartItemRow` and `CartPage` (`/cart`) with quantity increment/decrement controls, item removal, clear cart action, empty state, totals summary, and responsive styles in `src/index.css`; wired `/cart` route in `src/App.tsx`.
- **Options considered:** Delegating `quantity <= 0` removal entirely to `useCartStore.updateQuantity` vs duplicating conditional removal checks in UI components.
- **Decision & justification:** Keep `CartItemRow` thin by calling `updateQuantity(item.id, item.quantity - 1)` directly so the store remains the single source of truth for the `quantity <= 0` invariant.
- **Concepts explained:** Keeping domain invariants inside store actions, accessible button labels (`aria-label`) for icon/symbol controls (`-`, `+`), and derived selectors for cart totals.
- **TODO:** Decide unit testing strategy (Vitest + RTL) and E2E scope & structure (Playwright), write tests, and verify coverage & build.
