# Animation Directory Rewrite Plan

## Target Directory

- `src/animation`

## Rename Decision

- The repo should call this subsystem `animation`, not `motion`.
- `animation` is the product concern inside `inkwind`.
- `Motion` is the real external runtime dependency that powers values, springs, interpolation, and frame orchestration.
- Internal module naming should stay `animation`, but public type surfaces do not need fake vendor-neutral wrappers when the real runtime contract is already Motion-native.

## Rewrite Goal

Build a Motion-backed terminal animation subsystem that owns component animation lifecycle, shared frameloop coordination, and pre-compile live-style resolution for Motion-powered `style` fields.

## Current Rewrite Constraints

- Motion is the real backend and that is intentional.
- UI-level preset recipes are out of scope for now. Functional lifecycle and Motion-backed style support matter more than packaged effect catalogs.
- Primitive semantics are not part of this plan. The public primitive direction is the normal `style` field, not a semantic animation prop layer.
- `animatedStyle` should be removed entirely. The public API should expose live Motion-backed values directly on `style`.
- `03_tokens` and `04_styling` now define Chalk-backed and gradient-capable styling. Animation must integrate with that architecture instead of inventing a parallel visual rendering model.

## Direct `node_modules` Findings

- `motion@12.38.0` is the installed package version.
- The useful runtime surface available to us includes:
  - `animate`
  - `animateValue`
  - `motionValue`
  - `spring`
  - `springValue`
  - `attachSpring`
  - `followValue`
  - `mapValue`
  - `transformValue`
  - `interpolate`
  - `mix`
  - `frame`
  - `frameData`
  - `delay`
  - `time`
- The useful type and hook surface available to us includes:
  - `MotionValue`
  - `AnimationPlaybackControls`
  - `SpringOptions`
  - `useMotionValue`
  - `useMotionValueEvent`
  - `useSpring`
  - `useTransform`
  - `useTime`
  - `useVelocity`
- For Ink integration we should build around Motion value and object overloads, not DOM element overloads.

## Architecture Rules

### 1. Motion Is the Animation Engine

- Motion should own:
  - value state;
  - spring progression;
  - interpolation;
  - retargeting;
  - frame timing;
  - playback controls.
- `inkwind` should not reimplement a parallel animation math engine.
- Public `inkwind/animation` entrypoints may expose Motion-native types and hooks when they are the real runtime contract.

### 2. Styling Owns Visual Meaning

- Animation must not own:
  - Chalk renderer behavior;
  - gradient sampling;
  - token alias resolution;
  - text, border, or background painting rules;
  - ANSI composition policy.
- `src/styling` and `src/tokens` own visual semantics.
- `src/animation` only resolves live Motion-backed values into plain style snapshots before compilation.

### 3. Unified `style` Authoring Is the Target

- The same `style` field should carry both static values and live Motion-backed values.
- `animatedStyle` should not remain part of the intended long-term public API.
- Styling should own the typed allowlist of fields that can legally accept `MotionValue<T>`.
- Animation should consume that styling-owned contract and split unified style input into:
  - static compile-ready values;
  - live Motion-backed values that require subscription and snapshotting.
- The compiler must continue to receive plain resolved values only.

### 4. Controller Lifecycle Is the Missing Core Feature

- The controller layer must own:
  - scope creation and teardown;
  - start and stop;
  - subscription registration;
  - playback control retention;
  - interruption and retargeting;
  - batching and transition-safe emissions;
  - shared clock retention and release;
  - idle suspension when nothing live remains.
- Components should not manage Motion subscriptions or frameloop retention ad hoc inside leaf components.

## Proposed Internal Structure

```text
src/animation/
  controller/
  engine/
  presets/
  render/
  values/
  index.ts
```

## Directory Responsibilities

### `controller`

- Own component and subtree animation lifecycle.
- Keep `AnimationProvider` as the root config seam for shared manual timing.
- Add controller scope helpers and hooks for:
  - registration;
  - cleanup;
  - interruption;
  - playback tracking;
  - idle release.

### `engine`

- Be the only place where Motion is imported directly.
- Own:
  - Motion wrappers;
  - shared frameloop utilities;
  - manual timing integration;
  - vendor-specific shims or helpers we do not want spread across the package.

### `values`

- Own convenience helpers for:
  - creating Motion-backed values;
  - detecting Motion values;
  - resolving plain versus live values;
  - package-owned derived helpers that are more than thin re-exports.

### `render`

- Own the pre-compile live-style bridge.
- Split unified style input into:
  - static style fields;
  - live Motion-backed style fields.
- Create concurrent-safe external stores for live snapshots.
- Quantize terminal-discrete numeric and layout values before commit.
- Preserve non-numeric style payloads as plain values for the compiler.
- Never paint Chalk output or gradients here.

### `presets`

- Keep only shared motion spec aliases sourced from theme motion tokens and roles.
- Do not plan UI-level preset catalogs such as pulse, shimmer, ticker, or reveal recipes yet.

## Controller Lifecycle Model

### 1. Scope Ownership

- Every primitive or component that receives at least one live Motion-backed style field should resolve an animation controller scope.
- Scope identity should survive normal rerenders.
- Scope reset should happen only when the actual animation boundary changes.

### 2. Registration and Retention

- When unified style input contains live Motion-backed fields, the component registers those fields with the controller.
- The controller retains the shared manual clock on first active registration.
- The controller releases the shared manual clock when the last active registration in that scope is gone.
- Different subtrees may request different `maxFps` values, but retention and cleanup must still be centralized.

### 3. Subscription Lifecycle

- Live field subscriptions should be attached exactly once per stable identity set.
- When a field changes from one `MotionValue` to another:
  - old subscriptions must be detached first;
  - new subscriptions must attach after that;
  - stale snapshots must not leak across the swap.
- When a field becomes static, its live subscription must disappear.

### 4. Playback and Interruption

- Components need a stable lifecycle surface for retargeting or stopping in-flight animations.
- Controller ownership should cover:
  - cancellation;
  - replacement of current playback controls;
  - cleanup of derived or followed Motion values;
  - interruption-safe retargeting without leaked listeners.

### 5. Idle Behavior

- Scopes with no live subscribers and no active playback controls should become idle.
- Idle scopes must stop retaining the manual clock.
- Cleanup should be deterministic on unmount and on live-to-static transitions.

## Unified Style Integration

### 1. Styling Owns the Public Type Layer

- `src/styling` should own the long-term public resolvable-style contract for Motion-capable fields.
- `src/animation` should consume that contract instead of owning the permanent public style type itself.
- Any local `AnimationStyle` type that still exists should be treated as removable implementation debt, not as part of the target architecture.

### 2. Pre-Compile Split

- Unified style input must be split before compile into:
  - static values suitable for cache keys and ordinary compilation;
  - live Motion-backed values suitable for subscription and snapshotting.
- The compiler must never consume raw `MotionValue` instances directly.

### 3. Snapshot Semantics

- Numeric and layout values should be quantized to terminal-discrete results before rerender.
- Non-numeric values like:
  - theme roles;
  - border objects;
  - typography flags;
  - future gradient descriptors
  should be structurally compared and passed through as plain resolved values once snapped.
- Animation should not invent separate color or gradient semantics beyond Motion-driven value resolution plus terminal commit rules.

### 4. Remove `animatedStyle` Completely

- Route primitive and shared render helpers through the unified live-style bridge.
- Remove the separate `animatedStyle` prop shape from intended public and internal authoring surfaces.
- Stop teaching `useAnimatedStyle` as a public authoring surface if its work is fully internalized.
- Update docs, examples, and tests to author live values directly on `style`.

## Motion Helpers We Should Reuse First

### Value and Mapping Helpers

- `motionValue`
- `springValue`
- `attachSpring`
- `followValue`
- `mapValue`
- `transformValue`
- `interpolate`
- `mix`

### Scheduling and Playback Helpers

- `animate`
- `animateValue`
- `frame`
- `frameData`
- `delay`
- `time`

### React Integration Helpers

- `useMotionValue`
- `useMotionValueEvent`
- `useSpring`
- `useTransform`
- `useTime`
- `useVelocity`

## Public API Direction

- Keep `inkwind/animation` as the Motion-backed public entrypoint.
- Exposing native Motion types is acceptable when they are the exact runtime contract users construct and pass.
- Prefer native Motion helpers such as `motionValue(...)`, `useMotionValue(...)`, `useSpring(...)`, and `useTransform(...)` in public docs and examples.
- Remove thin aliases like `createAnimationValue(...)` and `useAnimationValue(...)` entirely rather than documenting or preserving them.
- Keep `AnimationProvider` as the provider-level config seam for shared manual timing.
- Add explicit controller lifecycle helpers for components and advanced consumers. Exact names can settle during implementation, but the plan should include a first-class surface in this shape:
  - `useAnimationController(...)`
  - `useAnimationScope(...)`
  - `createAnimationController(...)`
- Public docs and examples should teach `style={{ paddingX: useSpring(...) }}` instead of any parallel animation prop.

## Delivery Order

### 1. Lock the Contract

- Rewrite `07_animation` around Motion backend, controller lifecycle, and unified `style` authoring.
- Keep this plan aligned with `03_tokens`, `04_styling`, README, examples, and primitive render helpers.

### 2. Implement Controller Lifecycle

- Expand `src/animation/controller/**` beyond provider-only config.
- Land scope registration, cleanup, interruption, and retention helpers.
- Keep clock ownership in controller code, not spread across components.

### 3. Build Unified Live-Style Resolution

- Introduce or consume the styling-owned resolvable-style contract for Motion-capable fields.
- Teach `src/animation/render/**` to split, subscribe, snapshot, and quantize unified `style` input.
- Keep compiler inputs plain and cacheable.

### 4. Update Primitives and Components

- Route primitive shared render helpers through the unified live-style bridge.
- Remove `animatedStyle` from primitives and components rather than adapting it forward.
- Keep the normal `style` prop as the only intended authoring surface for live values.

### 5. Update Docs, Examples, and Tests

- Rewrite README and examples to show Motion-backed values on `style`.
- Remove `animatedStyle`-specific tests and replace them with unified live-style coverage.
- Add controller lifecycle tests and unified live-style resolution coverage.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc to controller scopes, cleanup semantics, provider config, and live-style bridge helpers.
- Document public controller helpers, Motion-native value usage, and quantization behavior where code owns it.
- Prefer dynamic references to styling-owned types instead of restating live style payloads manually.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/animation/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/animation/**`.
- Prioritize:
  - controller lifecycle registration and cleanup;
  - scope retargeting and interruption;
  - retain/release clock behavior;
  - unified style split between static and live fields;
  - quantization and structural equality for live snapshots;
  - removal of `animatedStyle`-specific codepaths;
  - typed animation error wrapping at Motion boundaries.
- These should stay unit-level. Visual smoothness belongs to showcase and manual validation, not unit suites.

## Error Handling

- Animation setup, controller lifecycle, and Motion integration boundaries should return `Result` / `ResultAsync` contracts with `AnimationError` payloads.
- Animation should own failures such as:
  - invalid controller config;
  - invalid animation lifecycle state;
  - Motion integration or cleanup failures.
- Styling continues to own styling-validation failures for illegal fields, unsupported targets, or invalid gradient and color authoring.

## Acceptance Criteria

- `src/animation` owns real controller lifecycle, not just provider-only clock setup.
- Motion remains the real animation backend.
- Components can author live Motion-backed values on the normal `style` field.
- Compiler entrypoints never consume raw `MotionValue` values directly; animation resolves plain snapshots first.
- `animatedStyle` is fully removed from the intended public API and target implementation.
- Animation integrates cleanly with the `03_tokens` and `04_styling` architecture instead of owning Chalk rendering, gradient sampling, or token semantics itself.
- Thin alias helpers around native Motion values are removed entirely.
