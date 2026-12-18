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
