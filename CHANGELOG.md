# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Router, mode, URL schema, and MVP setup

- **Did:** Installed `react-router` and added `public/_redirects` (`/* /index.html 200`) for Netlify SPA fallback.
- **Options considered:**
  - Router: React Router vs TanStack Router (criteria: nested layouts/params/search params API, data-loading model, learning/bundle cost, pairing with later stack; reading: `docs/router.md` → _Getting Started_ / _API Reference_).
  - React Router mode: Data mode vs Declarative mode (criteria: app size, loading/error handling placement, testability; reading: `docs/router.md` → _Getting Started_ and data-router links).
  - URL schema: `?page=1&search=...` + nested `/character/:id` via `Outlet` vs path-based alternatives like `/:page/:id` (criteria: shareable/bookmarkable links, Back/Forward behavior, keeping UI synced with URL; reading: `docs/router.md` → _Basic Routing_ and _Hooks_).
  - Unit & E2E testing strategy (Vitest/RTL and Playwright; reading: `docs/README.md`).
- **Decision & justification:**
  - **Router:** Chose React Router — simpler to start with for the course tasks (nested layouts, params, search params, navigation), has plenty of examples, and covers all Task 2 requirements without extra configuration.
  - **Mode:** Chose Data mode (`createBrowserRouter` + `RouterProvider`) — enables centralized route definitions, route-level `errorElement` / `loader`, and easier testing via `createMemoryRouter`.
  - **URL schema:** Chose `?page=1&search=...` + nested `/character/:id` via `Outlet` — query params for pagination and search keep links shareable and preserved across opening/closing details and Back/Forward navigation, while `:id` in the path clearly identifies the entity and gives a clean 404.
  - **Testing strategy & E2E scope:** Deferred by student — revisit immediately after the base MVP is deployed to Netlify and PR is opened.
- **Concepts explained:** Reviewed starter repository structure (`package.json`, `vite.config.ts`, `playwright.config.ts`), SPA fallback for Netlify (`public/_redirects`), and the `?page=1` default URL requirement.
- **TODO:** Build API/types layer (`src/types/character.ts`, `src/api/characters.ts`), router + layout + pages, then revisit unit (Vitest/RTL) and E2E (Playwright) testing decisions and implementation.
