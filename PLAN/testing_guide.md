# Package Unit Testing Guide

## Scope

- This document defines the shared unit-test contract for `packages/inkwind`.
- It is subordinate to the repository execution rules in [TESTING.md](../TESTING.md).
- It is a guide, not a numbered implementation phase.
- `examples` is intentionally outside the shared library unit-test tree for now.

## Goal

- Make every planned test suite mirror the future `packages/inkwind/src/**` layout.
- Keep the suites purely unit-level, deterministic, and fixture-driven.
- Keep the entire unit suite permanently non-interactive through `CI=true` test execution.
- Keep type checks, packaging checks, showcase smoke checks, and perf checks out of the unit suite.

## Directory Layout

```text
packages/inkwind/tests/
  unit/
    errors/
    foundation/
    tokens/
    styling/
    runtime/
    animation/
    primitives/
    components/
  setup/
    fixtures/
      <area>/
    mocks/
      modules/
    types/
```

- Every major `src/<area>` directory should mirror into `tests/unit/<area>` and `tests/setup/fixtures/<area>`.
- Large areas such as `components` should split into family subdirectories instead of dumping too many files into one folder.
- Shared test-only contracts stay in `packages/inkwind/tests/setup/types/**`.

## Canonical Test File Shape

- Keep `describe(...)` as the only top-level wrapper in each file.
- Prefer `test.each(create...Cases())("$name", ...)` over long bespoke inline setup.
- Treat package-local Bun test execution as the canonical path:
  - `packages/inkwind/.env.test` and the repo-root `.env.test` must keep `CI=true`
  - `packages/inkwind/bunfig.toml` owns the package-local Bun test root and preload
- Keep assertions focused on function or module boundaries, not end-to-end flows.
- Do not introduce interactive Ink test patterns again:
  - no live TTY loops
  - no resize-driven assertions
  - no `waitUntilExit()`-style terminal lifecycle tests
  - no `act(...)` scaffolding just to drive terminal renders
- When a unit crosses a nested dependency boundary, assert the collaboration explicitly with:
  - `toHaveBeenCalledTimes(...)`
  - `toHaveBeenCalledWith(...)`
- Keep each test file narrowly scoped to one module or one tightly related behavior slice.

## Fixture Contract

- Fixture builders live under `packages/inkwind/tests/setup/fixtures/<area>/**`.
- Fixtures return plain in-memory values only.
- Prefer case-builder names shaped like:
  - `createFormatBoundaryCases`
  - `createCompilerDiagnosticCases`
  - `createButtonVariantCases`
- Each case builder should return deterministic objects with an explicit `name` plus only the data the test needs.
- Reuse case builders instead of constructing large inline objects repeatedly.

## Existing Reference Suite

- The current detailed reference shape is the errors formatter suite in:
  - `packages/inkwind/tests/unit/errors/errors.test.ts`
  - `packages/inkwind/tests/setup/fixtures/errors/**.ts`
- That suite already demonstrates the preferred pattern:
  - one `describe(...)`
  - `test.each(...)`
  - fixture functions such as `createFormatBoundaryCases`, `createFormatDetailCases`, and `createFormatObjectCases`
  - no filesystem, process, or integration behavior

## Mock Policy

- Default to no mocks.
- Prefer direct pure-helper or module-level tests first.
- When collaboration must be asserted and the dependency is already loaded, prefer `spyOn(...)`.
- Use targeted `mock.module(...)` helpers only when import timing or side-effect prevention truly requires it.
- Any new module-mock helper should stay small, factory-based, per-test, and restore the actual module after the callback finishes.

## Legacy Mock Note

- `packages/inkwind/tests/setup/mocks/modules/codex.ts` and `packages/inkwind/tests/setup/mocks/modules/tui.ts` are old carryover helpers from a different tree shape.
- Do not copy that direction into new `inkwind` package tests.
- Future `inkwind` suites should prefer local `spyOn(...)` usage or new area-local mock helpers only when import timing forces a targeted `mock.module(...)` wrapper.

## What Does Not Belong in Unit Tests

- Type inference, declaration coverage, and generated type readability:
  - validate with `bun run check`
- Publish manifest and packed-file coverage:
  - validate with `bun pm pack --dry-run`
- Showcase interaction smoke tests and raw terminal behavior:
  - validate with `bun run showcase` and scenario pages
- Performance, rerender fanout, and animation smoothness:
  - validate with dedicated showcase/perf screens
- Interactive terminal behavior and frame-by-frame TUI simulation:
  - keep out of `packages/inkwind/tests/unit/**`
  - rely on non-interactive CI rendering only
- Filesystem access, temp directories, process spawning, network calls, real Codex CLI usage, or built-binary checks:
  - exclude from `packages/inkwind/tests/unit/**`

## Planned Coverage Model

- `errors` owns the reference suite for error creation, coercion, and formatting.
- `foundation`, `tokens`, `styling`, `runtime`, `animation`, `primitives`, and `components` each own their mirrored unit and fixture directories.
- Nested source areas such as `src/styling/compiler` should mirror their nested layout under the owning area, for example `tests/unit/styling/compiler` and `tests/setup/fixtures/styling/compiler`.
- The concrete suite list for each area belongs in that area's PLAN document instead of being centralized here.

## Acceptance Criteria

- Every numbered PLAN document points back to this shared unit-test guide.
- Each planned subsystem has a mirrored unit directory plus a mirrored fixture directory.
- Planned suites are expressed as fixture-driven unit cases, not integration-style flows.
- The plan clearly separates unit testing from type-check, packaging, showcase, and perf verification.
