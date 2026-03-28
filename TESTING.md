# Testing

## Unit Structure

1. All runnable repository tests for `inkwind` live under `packages/inkwind/tests/unit/**`.
2. `packages/inkwind/tests/setup/**` is shared test infrastructure only: preload, mocks, fixtures, and test-only types.
3. Unit tests always run in non-interactive CI mode. `CI=true` is defined in both the repository-root and `packages/inkwind` `.env.test` files so Bun picks it up for `bun test`.
4. `packages/inkwind/bunfig.toml` sets `[test].root = "tests"` and preloads `./tests/setup/preload.ts`, so package-local Bun commands resolve paths from `packages/inkwind/tests`.
5. Use `bun run --cwd packages/inkwind test:unit` for the full suite and `bun test unit/<area>` from `packages/inkwind` for targeted runs.

## Approved Pattern

1. Follow the currently implemented test structure used across `packages/inkwind/tests/unit/` closely.
2. Keep `describe()` as the only top-level wrapper in each `*.test.ts` file.
3. Prefer `test.each([{ name, ... }])("$name", ...)` with explicit case names and deterministic case data.
4. Keep the suite non-interactive at all times. Do not rely on live TTY resizing, `waitUntilExit()`, `act(...)`-driven Ink interaction loops, or continuously updating terminal frames.
5. Exercise pure helper or module-level functionality directly instead of building end-to-end flows.
6. Do not add filesystem access, temp directories, process spawning, network calls, real Codex CLI usage, or built-binary checks to `packages/inkwind/tests/unit/**`.
7. When a unit exercises a nested dependency boundary, add explicit `toHaveBeenCalledTimes(...)` and `toHaveBeenCalledWith(...)` assertions for that nested call path.

## Fixtures

1. Put deterministic data builders in `packages/inkwind/tests/setup/fixtures/**`.
2. Fixtures must return plain in-memory values only.
3. Prefer factory-style builders such as `create...(...)` helpers that let each case override only the fields it cares about.
4. Reuse fixture builders to keep case data short and explicit instead of constructing large inline state repeatedly.

## Mocks

1. `packages/inkwind/tests/setup/preload.ts` only provides suite-wide cleanup through `mock.restore()` and `mock.clearAllMocks()`.
2. Do not keep a global preload registry of `mock.module(...)` overrides. That leaks module replacements across unrelated unit files and fights Bun’s import timing rules.
3. Prefer `spyOn(...)` when you need call assertions against modules that may already be loaded in the same test run. This is the safest default for command handler units.
4. Use targeted `mock.module(...)` helpers from `packages/inkwind/tests/setup/mocks/**` only when a test must replace a module before first import or prevent original side effects entirely.
5. Keep those targeted module mocks factory-based and per-test. They should restore the actual module exports after the callback finishes instead of relying on a global reset registry.
6. Prefer `withImplementation(...)` or per-test `spyOn(...).mockImplementation(...)` over mutating shared mock implementations and hoping preload cleanup fixes them later.
7. Prefer pure helper tests first. Add a spy or module mock only when a boundary cannot be exercised as a direct unit.

## Types

1. Put shared test-only contracts in `packages/inkwind/tests/setup/types/**`.
2. Keep these types local to test setup concerns; they should not leak back into `src/**`.

## Integration Tests

1. The current repository test structure is intentionally unit-only.
2. `packages/inkwind/tests/unit/**` should assert isolated function-level behavior only.
3. There is no active integration test suite in this tree right now.
4. If integration coverage is added later, it must live in a separate directory and command, never mixed into `packages/inkwind/tests/unit/**`.
