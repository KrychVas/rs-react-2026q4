# Decision log — Weather Dashboard (Task 1)

## 2026-12-17 — Project tooling scripts & domain types (`src/types.ts`)

- **Did:** Added `typecheck` (`tsc --noEmit`) and `check` (`pnpm lint && pnpm format && pnpm typecheck && pnpm test`) scripts to `package.json`; created `src/types.ts` with `Units`, `Status`, `Weather`, and `SavedLocation`; verified `pnpm check` passes.
- **Options considered:** Keeping existing scripts vs. adding dedicated `typecheck` and `check` scripts (criteria: standalone typechecking without a full build, single local command mirroring CI); inlining `weather` in `SavedLocation` vs. extracting a separate `Weather` interface (`docs/TASK.md` Feature 4).
- **Decision & justification:** Added `typecheck` and `check` to quickly verify types without a full Vite build and run all checks in one command before pushing; extracted `Weather` into its own interface for cleaner `SavedLocation` readability and reuse across the API layer and components.
- **Concepts explained:** Role of `package.json` scripts, Vitest coverage thresholds, CI/Husky checks, and TypeScript union types & optional fields for `SavedLocation`.
- **TODO:** Complete Feature 2 (layout, units selector, and search form submit).

## 2026-12-17 — Utilities & Open-Meteo API client design (Step 2)

- **Did:** Implemented `src/lib/isRecord.ts`, `src/lib/temperature.ts`, `src/lib/weatherCodes.ts`, `src/api/weather.ts`, updated `src/types.ts` (`SearchRequest`, `CurrentWeather`, `SearchResult`), and added unit tests with mocked `fetch` (15/15 tests passing, `pnpm check` clean).
- **Options considered:** Runtime type validation via an `isRecord` type guard vs. type assertions (`as`); storing temperature in `°C` and formatting for UI vs. fetching pre-converted units; single combined fetch function vs. splitting `fetchWeather` (geocoding + forecast) and `fetchWeatherAt` (coordinates-only for refetch); passing `AbortSignal` for request cancellation (`docs/hooks.md` → `useEffect`, `docs/README.md` → Vitest).
- **Decision & justification:** Chose to extract `isRecord` to safely validate `unknown` API responses without `any`/`as`; store temperatures in `°C` and format to `°C`/`°F` in UI based on `units`; split `fetchWeather` and `fetchWeatherAt` to support future per-item refetch; pass `AbortSignal` into `fetch` to cancel stale requests.
- **Concepts explained:** `isRecord` edge cases (`null`, arrays), `fetch` HTTP error handling (`response.ok`), Open-Meteo empty geocoding results, URL encoding, propagating `AbortSignal`/`AbortError` across chained requests, and mocking `fetch` cleanly in Vitest.
- **TODO:** Decide on `useEffect` fetch/cleanup approach and implement Step 3 (`SearchBar`, `WeatherCard`, `WeatherZone`).

> **2026-12-18 — Note:** `CHANGELOG.md` was edited directly by the student (not through the AI-maintained record).

## 2026-12-18 — `useEffect` cleanup & Step 3 UI decomposition (`SearchBar`, `WeatherCard`, `WeatherZone`)

- **Did:** Implemented `SearchBar`, `WeatherCard`, and `WeatherZone` (with CSS Modules) and unit tests (`SearchBar.test.tsx`, `WeatherCard.test.tsx`, `WeatherZone.test.tsx`). Used semantic `<output>` (implicit `role="status"`) for loading to satisfy `jsx-a11y/prefer-tag-over-role`, `role="alert"` for errors, and empty-input guards in both `disabled` and `handleSubmit`. Verified `pnpm check` passes (8 test files, 21/21 tests).
- **Options considered:** `useEffect` cleanup via `AbortController` alone, boolean `ignore` flag alone, or `AbortController` + `signal.aborted` guard (criteria: cancelling real in-flight network requests, preventing race conditions and post-unmount state updates, `React.StrictMode` safety; reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`)).
- **Decision & justification:** Chose `AbortController` + `signal.aborted` check because `controller.abort()` cancels the actual browser network request (including in `React.StrictMode` and on rapid re-queries) while checking `controller.signal.aborted` before `setState` reliably prevents race conditions and updates after unmount. Split UI into `SearchBar` (controlled form + units), `WeatherCard` (pure display), and `WeatherZone` (4-state view + Save/Saved action; fetch hook planned for Step 4).
- **Concepts explained:** `useEffect` cleanup patterns, race conditions, `React.StrictMode` double-invocation, and separating presentational components from fetch logic.
- **TODO:** Decide on custom-hook boundaries (`useLocalStorage`, `useWeather`) and saved-locations state management (`useState` vs `useReducer`) before Step 4.

## 2026-12-20 — Custom-hook boundaries & `useReducer` for saved locations (Step 4)

- **Did:** Implemented and tested `savedLocationsReducer`, `useLocalStorage`, `useWeather`, `useSavedLocations`, and `useLocationRefetch` (11 test files, 28/28 tests passing, `pnpm check` green). Derived `loading` during render by request key in `useWeather` to satisfy `react(set-state-in-effect)`, removed `as`/`any` from `localStorage` parsing, normalized persisted `status: 'loading'` to `'idle'`, and refactored `useLocationRefetch` to track active `AbortController`s in a `Map` ref triggered only for `loading` items (preventing self-abort and error retry loops).
- **Options considered:** Extracting only the required `useLocalStorage` vs. also extracting `useWeather`, `useSavedLocations`, and `useLocationRefetch` (criteria: reusability, isolated testability, component readability; reading: `docs/hooks.md` → _Custom Hooks_). Managing `SavedLocation[]` + per-item fetch lifecycle with `useState` vs. `useReducer` (criteria: keeping add/remove/refetch consistent, expressing per-item `idle → loading → success/error` transitions, isolated unit-testing of pure update logic; reading: `docs/hooks.md` → _Basic Hooks_ (`useState`) & _Advanced Hooks_ (`useReducer`)).
- **Decision & justification:** Chose to extract dedicated custom hooks (`useLocalStorage`, `useWeather`, `useSavedLocations`, `useLocationRefetch`) so `App.tsx` stays focused on composition while fetch logic, `AbortController` cleanup, and `localStorage` sync remain reusable and testable in isolation. Chose `useReducer` (`savedLocationsReducer`) for `SavedLocation[]` because multiple interdependent actions (`add`, `remove`, `setUnits`, `setLoading`, `setSuccess`, `setError`, `replaceAll`) and per-item `idle → loading → success/error` transitions are cleaner, more consistent, and easier to unit-test as a pure reducer function.
- **Concepts explained:** Custom-hook boundaries and trade-offs between `useState` and `useReducer` for collection + async lifecycle state.
- **TODO:** Decide on Error Boundary design (Step 5) and overall testing strategy (Step 6), then implement `SavedLocations`, `ErrorBoundary`, and wire `App.tsx`.
