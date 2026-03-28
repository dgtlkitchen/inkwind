# Foundation Directory Rewrite Plan

## Target Directory

- `src/foundation`

## Rewrite Goal

Create a minimal, stable foundation layer for the rest of the package, replacing the current loose `src/shared.ts` utility bucket with explicit contracts and zero-ambiguity helpers.

## Proposed Internal Structure

```text
src/foundation/
  collections/
  ids/
  invariants/
  types/
  values/
  index.ts
```

## Responsibilities

- Own the lowest-level shared contracts only.
- Provide:
  - generic type utilities;
  - branded ids and keys;
  - invariant and assertion helpers;
  - collection helpers safe for hot paths.
- Avoid:
  - `AppError` ownership;
  - `Result` / `ResultAsync` aliases;
  - module-specific error creation;
  - component semantics;
  - styling descriptors;
  - Ink-specific prop knowledge;
  - demo-only helpers.

## Why the Current State Is Outdated

- `src/shared.ts` mixes parsing, typing, string helpers, and transformer support.
- There is no clear ownership boundary between:
  - library-wide contracts;
  - compiler helpers;
  - renderer-specific logic.
- Performance-sensitive helpers are mixed with convenience code, which encourages accidental hot-path churn.

## Design Standards

### 1. Explicit Contracts

- Every exported helper must have one clear responsibility.
- Shared utilities must be named by behavior, not convenience.

### 2. Zero Hidden Widening

- No accidental `string | undefined` widening where normalized types can be stronger.
- Branded types for:
  - style cache keys;
  - component ids;
  - collection ids.

### 3. Clear Boundary with `src/errors`

- Foundation should not own the package error model anymore.
- `src/errors` owns:
  - `AppError`
  - neverthrow aliases
  - coercion from thrown/unknown values
- Foundation only owns the lowest-level assertions and generic utilities that other modules may use while building typed errors.

## Performance Strategy

- Keep helpers allocation-light.
- Move regex literals and static tables to module scope.
- Avoid generic helpers that look elegant but allocate intermediate arrays in hot paths.
- Keep collection helpers specialized enough for:
  - cached lookup;
  - stable iteration;
  - ordered ids;
  - structural sharing.

## Modern TypeScript Plan

- Use `type` aliases throughout.
- Use `satisfies` to validate constant descriptor objects.
- Use branded primitive types where opaque meaning matters.
- Keep public foundation contracts explicit and importable across the package.
- Keep runtime event vocabularies out of foundation; they belong to `src/runtime` and can depend on lower-level foundation types when needed.

## Proposed Key Exports

- `type NormalizedStyleKey`
- `type ComponentId`
- `assertNever(...)`
- `invariant(...)`

## Migration Workstreams

### 1. Break Up `src/shared.ts`

- Move generic concerns into `src/foundation`.
- Leave compiler/styling-specific logic to their own layers.
- The first-pass split should be explicit:
  - `kebabCaseToCamelCase`, `isValidNumericValue`-style low-level value helpers, and future branded key/id helpers may live in `foundation` only if they stay domain-agnostic;
  - `isFragment`, `parseFragment`, `parseArbitraryValue`, `parseFractionalValue`, `parsePercentageValue`, and `numericTransformer(...)` belong to compiler/styling migration work, not long-term foundation;
  - `percentageFallback(...)` and `spatialTransformers(...)` belong to compiler/styling work because they encode descriptor and renderer-facing behavior;
  - Ink prop shapes, transformer maps, and renderer-aware utility parsing leave foundation entirely.

### 2. Support Module Error Layouts Without Owning Them

- Foundation should support module error systems through:
  - branded ids;
  - invariant helpers;
  - small value utilities;
  - stable shared types
  but should not define the error shapes themselves.

### 3. Define Shared Key Types

- Normalize cache and selector ids into branded types.
- Remove stringly “anything goes” keying patterns.

## Module Error Layout Pseudocode

- Each major directory should own local error files alongside its normal module contracts.
- The package pattern should look like:

```text
src/styling/compiler/
  errors.ts
  types.ts
  ...
```

```ts
// src/runtime/types.ts
import type { ResultAsync } from "neverthrow"
import type { AppError } from "../errors/types.ts"

type RuntimeErrorCode = "runtime_focus_missing" | "runtime_store_conflict"

type RuntimeError = AppError & {
 code: RuntimeErrorCode
 module: "runtime"
}

// default posture: local aliases are fine when a module contract reads better with them
type RuntimeResultAsync<T> = ResultAsync<T, RuntimeError>
```

```ts
// src/runtime/errors.ts
import { errAsync } from "neverthrow"
import { createAppError } from "../errors/create.ts"

const runtimeError = (code: "runtime_focus_missing" | "runtime_store_conflict", message: string) =>
 createAppError({
  code,
  message,
  module: "runtime"
 })

const errRuntimeAsync = (code: "runtime_focus_missing" | "runtime_store_conflict", message: string) =>
 errAsync(runtimeError(code, message))
```

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc as helpers and contracts land.
- Document exported branded types, assertion helpers, invariants, and any non-obvious normalization utilities.
- Keep names aligned with the owning symbols, such as `ComponentId`, `NormalizedStyleKey`, and `invariant`.
- Prefer dynamic type references to real exported types instead of manually duplicating signatures in prose.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep all runnable suites in `packages/inkwind/tests/unit/foundation/**`.
- Keep deterministic case builders in `packages/inkwind/tests/setup/fixtures/foundation/**`.
- Planned suites:
  - `ids.test.ts` with `createNormalizedStyleKeyCases` and `createComponentIdCases`
  - `invariants.test.ts` with `createInvariantCases` and `createAssertNeverCases`
  - `collections.test.ts` with `createStableCollectionCases`, `createOrderedLookupCases`, and `createStructuralSharingCases`
  - `values.test.ts` with `createNormalizationValueCases`
- These suites should stay mock-free and test pure helpers directly.
- Hot-path timing work belongs to showcase/perf verification, not the unit suite.

## Acceptance Criteria

- `src/foundation` replaces the old generic helper dump.
- Shared contracts become explicit and stable.
- Error ownership is pushed out into `src/errors` and module-local error files instead of remaining mixed into foundation.
- Hot-path helpers are low-allocation and narrowly scoped.
- Other directories can depend on `foundation` without importing accidental domain logic.
