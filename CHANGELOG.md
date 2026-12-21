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

## 2026-12-21 — Character types and Rick & Morty API client

- **Did:** Created `src/types/character.ts` and `src/api/characters.ts` with `fetchCharacters` and `fetchCharacterById` supporting `AbortSignal`.
- **Options considered:** How to model character fields for list vs detail views, and how to handle HTTP 404 from the Rick & Morty API (empty search vs non-existent character ID).
- **Decision & justification:**
  - List shows `id`, `name`, `image`, `status`, `species`; detail view adds `gender`, `origin.name`, `location.name`, and `episode.length`.
  - In `fetchCharacters`, HTTP 404 returns an empty `CharactersResponse` (`pages: 0, results: []`) so empty searches render a "Nothing found" state instead of crashing.
  - In `fetchCharacterById`, HTTP 404 throws a `Response` with status `404` so React Router's `errorElement` handles missing characters cleanly.
- **Concepts explained:** Rick & Morty API 404 behavior on empty search queries vs missing entity IDs; passing `AbortSignal` to `fetch`.
- **TODO:** Design route tree and data-loading flow (Step 3), build layout + pages in small slices, then revisit unit and E2E testing decisions.

## 2026-12-21 — Step 3a: Route tree, Layout, About, and 404 shell

- **Did:** Created `src/components/Layout.tsx`, `src/pages/AboutPage.tsx`, `src/pages/NotFoundPage.tsx`, initial `src/pages/CatalogPage.tsx` and `src/pages/CharacterDetailPage.tsx` shells, `src/router.tsx` (`routes` + `createBrowserRouter`), `src/index.css`, and wired `<RouterProvider>` in `src/App.tsx`.
- **Options considered:** Nesting `CatalogPage` with an `index` child + `character/:id` child inside a pathless route vs a separate route path; preserving query params on close via `useLocation().search`; normalizing missing/invalid `?page` with `replace: true`.
- **Decision & justification:**
  - Chose a root `/` `Layout` with `NavLink` + `<Outlet />`, a nested `CatalogPage` hosting `character/:id` in its `<Outlet />`, sibling `about`, and `*` for 404.
  - Chose `replace` redirect to `?page=1` when `page` is missing/invalid so browser history stays clean for Back/Forward.
  - Chose closing details via `Link` to `/${location.search}` so active `page` and `search` query params are preserved.
- **Concepts explained:** Why a route with children (`CatalogPage` + `character/:id`) uses a pathless parent route with `{ index: true, element: null }` instead of `index: true` on `CatalogPage` itself; exporting `routes: RouteObject[]` for future `createMemoryRouter` tests.
- **TODO:** Implement Step 3b (CatalogPage loader, `?page=1` normalization, search, list, pagination) and Step 3c (CharacterDetailPage loader, loading indicator, errorElement).

## 2026-12-21 — Step 3b & 3c: CatalogPage, CharacterDetailPage, loaders, and RouteError

- **Did:** Implemented `catalogLoader` and full `CatalogPage` (submit-based search, character grid, URL-synced pagination, detail loading state), `characterDetailLoader` and full `CharacterDetailPage` (fields + `Close` link preserving `location.search`), `src/components/RouteError.tsx`, wired loaders and `errorElement` in `src/router.tsx`, styled master-detail layout in `src/index.css`, and updated `src/App.test.tsx` to use `createMemoryRouter` with mocked `fetch`.
- **Options considered:**
  - Search trigger: form submit (Enter / Search button) vs live onChange with debounce.
  - Default `?page=1` normalization: `redirect(...)` inside `catalogLoader` vs `useEffect` + `setSearchParams(..., { replace: true })`.
- **Decision & justification:**
  - **Search:** Chose form submit (Enter / Search button) — avoids spamming the API on every keystroke, makes Playwright E2E tests more deterministic, and cleanly resets `page` to `1` on new searches.
  - **Default `?page=1`:** Chose `redirect(...)` in `catalogLoader` — prevents an extra render flicker, guarantees a valid `?page=1` in the URL before loading data, and avoids polluting browser history.
- **Concepts explained:** Handling detail loading state in the parent `CatalogPage` via `useNavigation()` (so the loading indicator is visible even before `CharacterDetailPage` mounts on first selection), and isolating detail 404 errors to the detail pane via a child `errorElement`.
- **TODO:** Run full MVP verification (`lint`, `format`, `build`, `test`, `e2e`, `verify:harness`), deploy to Netlify and open PR to `routing`, then decide and implement full unit (Vitest/RTL >= 80% coverage) and E2E (Playwright) test suites.

## 2026-12-21 — Step 4: Testing strategy decisions & Unit/RTL test suite

- **Did:** Replaced `<search>` with `<form aria-label="Search characters">` in `src/components/SearchForm.tsx` and added Vitest + RTL unit and integration tests (`src/api/characters.test.ts`, `src/components/SearchForm.test.tsx`, `src/components/Pagination.test.tsx`, expanded `src/App.test.tsx`).
- **Options considered:**
  - Network mocking for unit/RTL tests: `vi.spyOn(globalThis, 'fetch')` vs `vi.mock('../api/characters')` vs MSW (criteria: fidelity to real `fetchCharacters` & loaders, extra dependencies, maintenance cost; reading: `docs/README.md` → Vitest / RTL).
  - Playwright E2E spec structure: inline role-based locators in `e2e/*.spec.ts` vs Page Object helper class (criteria: spec count, locator reuse, readability, maintenance; reading: `docs/README.md` → Playwright).
- **Decision & justification:**
  - **Unit/RTL network mocking:** Chose `vi.spyOn(globalThis, 'fetch')` — verifies real `fetchCharacters` behavior (parsing, 404 on empty search, `AbortSignal`) and route loaders without adding dependencies like MSW or mocking away the HTTP contract.
  - **Playwright E2E structure:** Chose inline role-based locators in `e2e/*.spec.ts` — keeps 4 focused user-journey specs readable and easy to maintain without premature Page Object abstraction.
- **Concepts explained:** `jsx-a11y/prefer-tag-over-role` lint rule (`<form aria-label>` vs `<form role="search">`), testing data routers via `createMemoryRouter(routes, { initialEntries })`.
- **TODO:** Implement Step 5 (Playwright E2E user-journey specs in `e2e/`, SVG favicon in `public/favicon.svg` + `index.html`, responsive CSS polish) and run full verification suite.

## 2026-12-21 — Step 5: Playwright E2E journeys, portal SVG favicon, and UI polish

- **Did:** Fixed `cleanup()` isolation in `src/App.test.tsx`, expanded `e2e/example.spec.ts` with 4 user-journey specs (pagination + Back, search + empty state, master-detail open/close preserving query params, 404 fallback) using inline role-based locators and deterministic route stubs, added portal SVG favicon (`public/favicon.svg` + `index.html`), and polished hover/focus/sticky styles in `src/index.css`.
- **Options considered:** Inline role-based locators vs Page Object helpers (decided in Step 4); deterministic `page.route` stubs vs live external API calls in headless E2E.
- **Decision & justification:** Implemented the 4 inline-locator Playwright specs as decided in Step 4, with `page.route` fixtures so E2E tests stay fast, deterministic, and independent of external API rate limits, plus added a Rick & Morty portal SVG favicon and polished interactive states.
- **Concepts explained:** Why `cleanup()` is needed when rendering twice inside a single RTL test (`findAllByRole` resolves immediately on already-mounted elements); using `page.route` in Playwright to keep E2E specs deterministic against the built app.
- **TODO:** Commit and push Step 5 to `routing_KrychVas`, verify green CI checks on PR #2 and live Netlify deploy.
