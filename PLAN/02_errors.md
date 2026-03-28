# Errors Directory Rewrite Plan

## Target Directory

- `src/errors`

## Scope

- This plan applies to `packages/inkwind` only.
- `examples` should stay simpler and does not need its own neverthrow-heavy architecture.

## Rewrite Goal

Turn error handling into a first-class package subsystem built on `neverthrow`, with `AppError` as the shared payload contract, module-owned narrow error types, and `Result`/`ResultAsync` as the default control-flow boundary for all fallible library work.

## Current Base We Already Have

- `packages/inkwind/src/errors/types.ts` defines the current `AppError` shape.
- `packages/inkwind/src/errors/create.ts` already creates narrowed `AppError` instances.
- `packages/inkwind/src/errors/adapters.ts` already handles `unknown` to `AppError` coercion.
- `packages/inkwind/src/errors/format/**` already provides formatting and serialization helpers.
- The rewrite should preserve this direction and expand it, not replace it with generic thrown strings.

## Installed `neverthrow` Findings

- Installed version: `neverthrow@8.2.0`
- The README and type surface expose these top-level exports:
  - `ok`
  - `err`
  - `Ok`
  - `Err`
  - `Result`
  - `ResultAsync`
  - `okAsync`
  - `errAsync`
  - `fromThrowable`
  - `fromAsyncThrowable`
  - `fromPromise`
  - `fromSafePromise`
  - `safeTry`
- The installed method surface we should actively design around includes:
  - `map`
  - `mapErr`
  - `andThen`
  - `asyncAndThen`
  - `orElse`
  - `match`
  - `unwrapOr`
  - `andTee`
  - `orTee`
  - `andThrough`
  - `asyncAndThrough`
  - `combine`
  - `combineWithAllErrors`
- Important usage notes from the installed README and declarations:
  - `ResultAsync` is `thenable`, but should still be treated as a typed result pipeline, not as a plain promise replacement.
  - `safeTry` is supported for both generator and async-generator flows.
  - `safeUnwrap()` is deprecated and should not shape the architecture.
  - `_unsafeUnwrap` and `_unsafeUnwrapErr` are test-only escape hatches.

## Core Decision

### 1. `AppError` Must Not Be Based on `Err`

- `Err<T, E>` is the failure branch of a `Result`, not a reusable domain error base class.
- `AppError` should remain a typed `Error`-compatible payload.
- The canonical pattern is:
  - `Result<T, AppError>`
  - `ResultAsync<T, AppError>`
- Not:
  - subclassing or intersecting `AppError` with neverthrow's `Err`
  - passing `Err` objects around as if they were the actual domain error

### 2. Keep Package-Wide Aliases

- `src/errors` should export explicit aliases such as:
  - `type AppResult<T, E extends AppError = AppError> = Result<T, E>`
  - `type AppResultAsync<T, E extends AppError = AppError> = ResultAsync<T, E>`
- This keeps the neverthrow dependency explicit but gives the package a stable local vocabulary.
- These aliases are internal package vocabulary, not part of the default consumer-facing public API.

### 3. Keep Boundary Coercion Helpers

- Some kind of `adapters.ts` or future `coerce.ts` still makes sense.
- Its job is narrow and useful:
  - convert `unknown` to typed `AppError`;
  - wrap thrown sync functions with `Result.fromThrowable`;
  - wrap rejecting promises with `ResultAsync.fromPromise` or `fromAsyncThrowable`.
- neverthrow does not remove this need.

## Proposed Internal Structure

```text
src/errors/
  format/
    describe.ts
    index.ts
    serialize.ts
    utils.ts
  adapters.ts
  create.ts
  index.ts
  types.ts
```

## Responsibilities

- Own package-wide error contracts only.
- Provide:
  - `AppError`
  - `AppResult`
  - `AppResultAsync`
  - `createAppError`
  - unknown/thrown-value coercion
  - error formatting for logs and diagnostics
- Avoid:
  - module-specific error code registries;
  - renderer-specific Ink emission logic;
  - component-family-local error semantics;
  - example-app error infrastructure.

## Module-Owned Error Model

### 1. Every Major Directory Owns Its Own Error Type

- `src/tokens` owns `TokenError`
- `src/styling` owns `StylingError`
- `src/styling/compiler` owns `CompilerError`
- `src/runtime` owns `RuntimeError`
- `src/animation` owns `AnimationError`
- `src/primitives` owns `PrimitiveError`
- `src/components` owns family-local errors such as `ButtonError`, `DialogError`

### 2. Every Module Gets Local `types.ts` and `errors.ts`

- In this plan, "module" means:
  - each top-level subsystem such as `tokens`, `styling`, `runtime`, and `animation`;
  - focused submodules with their own real contracts, such as `styling/compiler`;
  - component families that own real fallible workflows, such as `forms`, `overlays`, or `navigation`.
- `types.ts` owns the narrow error code unions, context contracts, and local result aliases.
- `errors.ts` exists only when that subsystem or family has meaningful fallible boundaries to wrap.
- Shared `AppError` stays centralized in `src/errors`, but error codes and context stay module-local.

### 3. Pseudocode Template

```ts
// src/styling/compiler/types.ts
import type { AppError, AppResult, AppResultAsync } from "../../errors/index.ts"

type CompilerErrorCode =
 | "compiler_unknown_token"
 | "compiler_invalid_variant"
 | "compiler_unsupported_target"

type CompilerErrorContext = {
 field?: string
 token?: string
 target?: string
}

type CompilerError = AppError & {
 code: CompilerErrorCode
 context?: CompilerErrorContext
 module: "compiler"
}

type CompileResult<T> = AppResult<T, CompilerError>
type CompileResultAsync<T> = AppResultAsync<T, CompilerError>

export type { CompileResult, CompileResultAsync, CompilerError, CompilerErrorCode }
```

```ts
// src/styling/compiler/errors.ts
import { err, Result, ResultAsync } from "neverthrow"
import { createAppError, fromUnknownError } from "../../errors/index.ts"
import type { CompilerError, CompilerErrorCode } from "./types.ts"

const createCompilerError = (
 code: CompilerErrorCode,
 message: string,
 context?: CompilerError["context"]
): CompilerError =>
 createAppError({
  code,
  context,
  message,
  module: "compiler"
 })

const errCompiler = (
 code: CompilerErrorCode,
 message: string,
 context?: CompilerError["context"]
) => err(createCompilerError(code, message, context))

const fromCompilerThrowable = <Args extends readonly unknown[], Value>(
 fn: (...args: Args) => Value,
 code: CompilerErrorCode,
 message: string
) =>
 Result.fromThrowable(fn, fromUnknownError({ code, message, module: "compiler" }))

const fromCompilerPromise = <Value>(
 promise: Promise<Value>,
 code: CompilerErrorCode,
 message: string
) =>
 ResultAsync.fromPromise(
  promise,
  fromUnknownError({ code, message, module: "compiler" })
 )

export { createCompilerError, errCompiler, fromCompilerPromise, fromCompilerThrowable }
```

## Recommended `neverthrow` Usage Patterns

- The listed constructor, wrapper, composition, and aggregation helpers are repo-approved defaults.
- Modules should prefer the package alias layer for result types, but the package explicitly approves the broader installed method surface for implementation work.

### 1. Constructors and Wrappers

- Use `ok` and `err` for sync results.
- Use `okAsync` and `errAsync` for async results.
- Use `Result.fromThrowable` and `fromThrowable` for throwy sync code.
- Use `ResultAsync.fromPromise`, `fromPromise`, and `fromAsyncThrowable` for async boundaries.

### 2. Composition

- Use `map` and `mapErr` for narrow transforms.
- Use `andThen` for main-path chaining.
- Use `orElse` for recovery branches.
- Use `andThrough` for validating side branches that can fail.
- Use `andTee` and `orTee` for logging/metrics side effects that must not alter the main result.

### 3. Aggregation

- Use `Result.combine` / `ResultAsync.combine` for short-circuiting aggregate work.
- Use `combineWithAllErrors` when generators or validation passes need the full error set.

### 4. Dense Multi-Step Flows

- Use `safeTry` for dense procedural flows where repeated `isErr()` checks would create noise.
- Do not let `safeTry` turn the architecture into generator soup; reserve it for genuinely sequential pipelines.

### 5. Boundaries

- Use `match` or `unwrapOr` at the final boundary where a result must be consumed.
- Do not leave unconsumed results hanging around.
- Do not use `_unsafeUnwrap` or `_unsafeUnwrapErr` outside tests.
- The rewrite plan does not preserve normal throwing control flow inside the library:
  - render-time component work should consume or project results instead of throwing;
  - user callbacks should be wrapped into result boundaries before their failures cross package seams;
  - invariant failures should become typed error results instead of ad hoc thrown exceptions.

## Error Formatting and Diagnostics

- Keep `src/errors/format/**` as the single formatting home.
- Formatting must work for:
  - terminal logs;
  - build diagnostics;
  - generated tooling failures;
  - future debug/inspection screens.
- Formatting helpers should accept `AppError` and `unknown`, not only one concrete module error type.

## Migration Workstreams

### 1. Keep the Existing Base `AppError` Slice

- Preserve the current `AppError`, `createAppError`, coercion, and formatter direction.
- Tighten types and naming rather than rebuilding from scratch.

### 2. Add Module Error Contracts

- Require every major package directory and fallible component family to own local `types.ts`, plus local `errors.ts` where real fallible workflows exist.
- Move away from vague thrown strings and ad hoc `Error` usage.

### 3. Migrate Fallible APIs

- Replace throw-based internal control flow with `Result` / `ResultAsync`.
- Wrap framework, renderer, and user-callback failure points into typed results before they escape into the rest of the package.

### 4. Keep Examples Simple

- Do not mirror the full library error system into `examples`.
- The showcase can consume already-handled library boundaries and keep its own logic lightweight.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and write JSDoc together with error types, factories, and coercion helpers.
- Document exported error payloads, result aliases, coercion wrappers, and formatter entrypoints.
- Keep names aligned with the owning symbols, such as `AppError`, `AppResultAsync`, `createAppError`, and `fromUnknownError`.
- Prefer dynamic type references to real exported types instead of duplicating error shapes manually.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and use `packages/inkwind/tests/unit/errors/**` as the reference suite shape for the rest of the package.
- Keep fixtures in `packages/inkwind/tests/setup/fixtures/errors/**`.
- Planned suites:
  - `create.test.ts` with `createAppErrorCases`, `createRetryableDefaultCases`, and `createCauseCarryCases`
  - `adapters.test.ts` with `createUnknownErrorCases`, `createCompatibleAppErrorCases`, and `createWrappedForeignAppErrorCases`
  - `errors.test.ts` with the existing formatter case builders `createFormatBoundaryCases`, `createFormatDetailCases`, and `createFormatObjectCases`
  - `result.test.ts` with `createThrowableWrapperCases`, `createPromiseWrapperCases`, and `createCombineAllErrorCases`
  - module-local `errors.ts` suites that reuse the same pattern per area instead of inventing one global mega-suite
- These suites should stay mock-free and operate on plain in-memory values only.
- `_unsafeUnwrap` and `_unsafeUnwrapErr` may appear in tests when a result needs explicit branch extraction, but production code should not rely on them.
- Type-only alias validation for `AppResult` and `AppResultAsync` belongs to `bun run check`, not the unit suite.

## Acceptance Criteria

- `packages/inkwind` adopts neverthrow as the default internal error-control-flow model.
- `AppError` remains the shared payload shape.
- Every major module and fallible component family owns a narrow error type plus local `types.ts`, with `errors.ts` added where meaningful fallible boundaries exist.
- Boundary coercion helpers remain small and purposeful.
- `examples` stays outside the heavy error-model architecture.
