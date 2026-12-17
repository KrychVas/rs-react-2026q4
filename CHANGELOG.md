# Decision log — Weather Dashboard (Task 1)

## 2026-12-17 — Project tooling scripts & domain types (`src/types.ts`)

- **Did:** Added `typecheck` (`tsc --noEmit`) and `check` (`pnpm lint && pnpm format && pnpm typecheck && pnpm test`) scripts to `package.json`; created `src/types.ts` with `Units`, `Status`, `Weather`, and `SavedLocation`; verified `pnpm check` passes.
- **Options considered:** Keeping existing scripts vs. adding dedicated `typecheck` and `check` scripts (criteria: standalone typechecking without a full build, single local command mirroring CI); inlining `weather` in `SavedLocation` vs. extracting a separate `Weather` interface (`docs/TASK.md` Feature 4).
- **Decision & justification:** Added `typecheck` and `check` to quickly verify types without a full Vite build and run all checks in one command before pushing; extracted `Weather` into its own interface for cleaner `SavedLocation` readability and reuse across the API layer and components.
- **Concepts explained:** Role of `package.json` scripts, Vitest coverage thresholds, CI/Husky checks, and TypeScript union types & optional fields for `SavedLocation`.
- **TODO:** Complete Feature 2 (layout, units selector, and search form submit).
