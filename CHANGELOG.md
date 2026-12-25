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
