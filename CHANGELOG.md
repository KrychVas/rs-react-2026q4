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
