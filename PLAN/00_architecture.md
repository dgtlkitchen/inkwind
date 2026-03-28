# Final Rewrite Architecture

## Goal

- Turn `inkwind` into a package-first terminal UI library that is structurally close to shadcn:
  - install the package;
  - import typed primitives;
  - import typed higher-level components;
  - consume a private showcase app that uses the same public API as external users.
- Remove Tailwind-style magic class strings from the planned architecture.
- Make typed tokens, typed style fields, and generated recipe metadata the only long-term styling story.

## Repository Layout

```text
.
  packages/
    inkwind/  publishable library workspace
  examples/   private showcase workspace
  PLAN/       rewrite docs
```

## Proposed `packages/inkwind/` Workspace Layout

```text
packages/inkwind/
  src/
    foundation/
    errors/
    tokens/
    styling/
      compiler/
    runtime/
    animation/
    primitives/
    components/
    index.ts
  tests/
  package.json
```

## Proposed `examples/` Workspace Layout

```text
examples/
  app/
  blocks/
  pages/
  perf/
  scenarios/
  state/
  index.tsx
  package.json
```

## Current-to-Target Migration Map

- The rewrite should document a phased hardening path from the current source tree into the future package layout instead of pretending the current folders vanish all at once.
- Current directories map into the target architecture like this:
  - `src/shared.ts` -> split into `src/foundation`, plus styling/compiler-specific helpers moved into their owning areas;
  - `src/data/*` -> `src/tokens/*` for canonical token data, with recipe-specific aliases left to `src/styling`;
  - `src/transformers/*` -> `src/styling/compiler/*` for typed style resolution and Ink-facing emission tables;
  - `src/lib/compile-class.ts` and normalization helpers -> short-lived migration/styling compiler internals until typed `style` fully replaces string inputs;
  - `src/lib/useInkwind.ts` and provider/runtime wiring -> `src/runtime/*`;
  - `src/components/*` -> split into `src/primitives/*`, `src/components/*`, and `src/runtime/*` depending on whether a file owns rendering, composition, or runtime state;
  - `src/intellisense/*` -> removed with the class-string surface instead of being preserved as a long-term package module;
  - `src/errors/*` -> stays `src/errors/*` as the shared package error layer.
- Migration notes belong in each later area document so the architecture plan gives the top-level map and each subsystem plan gives the local extraction path.

## Directory Responsibilities

### `src/foundation`

- Lowest-level shared contracts and allocation-aware helpers.
- Owns:
  - branded ids and normalized keys;
  - invariant helpers;
  - stable collection utilities;
  - package-wide type helpers.

### `src/errors`

- Package-wide neverthrow-integrated error infrastructure.
- Owns:
  - base `AppError` contracts;
  - `AppResult` and `AppResultAsync` aliases;
  - `createAppError`;
  - formatting and serialization helpers;
  - boundary coercion from thrown and unknown values.

### `src/tokens`

- Canonical design-token vocabulary.
- Owns:
  - raw scales;
  - semantic color roles;
  - spacing, border, text, and animation tokens;
  - component-facing token aliases.

### `src/styling`

- Public typed authoring model.
- Owns:
  - `style` field contracts;
  - style normalization;
  - recipes;
  - semantic prop to `style` projection rules for primitives and components;
  - variant descriptors;
  - typed token mappings;
  - `compiler/`, a small pure submodule that resolves typed style plus the active theme into Ink-facing props.

### `src/runtime`

- Stable runtime services and subscriptions.
- Owns:
  - provider lifecycle;
  - theme loading, config-sourced theme injection, and fallback to the built-in default theme;
  - selector-based stores;
  - public hooks and selectors for advanced consumers;
  - focus and collections;
  - geometry registry and viewport snapshots;
  - overlay placement and layer stacks;
  - overlay and shared interaction state;
  - passing the active theme into styling/compiler resolution at render time.

### `src/animation`

- Terminal-first animation engine backed by Motion math and value helpers.
- Owns:
  - animation values;
  - scheduler;
  - presets;
  - reduced-motion behavior.

### `src/primitives`

- Installable base building blocks.
- Owns:
  - `Box`
  - `Flex`
  - `Stack`
  - `Text`
  - `Spacer`
  - `Separator`
  - `Center`

### `src/components`

- Installable higher-level widgets.
- Owns families such as:
  - actions;
  - feedback;
  - forms;
  - navigation;
  - overlays;
  - data;
  - shell.

### `examples`

- Consumer showcase app.
- Owns:
  - docs blocks;
  - gallery pages;
  - scenario screens;
  - rerender/perf harnesses.

## Core Public Surface

- Base primitives:
  - `Box`
  - `Flex`
  - `Stack`
  - `Text`
  - `Spacer`
  - `Separator`
  - `Center`
- Runtime and styling:
  - `InkwindProvider`
  - `createRuntime`
  - `createRecipe`
  - `useInkwindRuntime`
  - focused selector hooks such as `useFocusState`, `useOverlayState`, and `useRuntimeSelector`
  - descriptor utilities such as `definePrimitive`, `defineComponent`, and `defineRecipe`
  - typed `style` contracts
- Higher-level components:
  - `Button`
  - `Badge`
  - `Alert`
  - `Input`
  - `Checkbox`
  - `Switch`
  - `Tabs`
  - `Dialog`
  - `Popover`
  - `Tooltip`
  - `Command`
  - `Table`

## Public Authoring Model

### 1. Typed Tokens and Style Fields Only

- Public styling is authored through typed tokens and typed fields.
- Example categories:
  - color roles;
  - spacing;
  - border;
  - typography;
  - layout;
  - positioning;
  - emphasis;
  - animation bindings.
- Tailwind-like utility strings are not part of the planned authoring surface.

### 2. Recipe-Driven Component Typing

- Components expose narrow typed variants such as:
  - `variant`
  - `size`
  - `tone`
  - `intent`
  - `state`
- Variant unions are generated from component descriptors, not handwritten.

### 2.5. Shadcn-Like Means Package Ergonomics, Layout, and Export Predictability

- "Structurally close to shadcn" is a package-ergonomics rule, not an instruction to mimic browser APIs or copy shadcn's docs voice wholesale.
- The normative parts are:
  - consumers install `inkwind` and import from the package instead of copying snippets;
  - source folders stay predictable and family-oriented;
  - exports stay stable and easy to scan from the package root or explicit feature entrypoints;
  - recipes and variants stay local to the primitive/component families they power.
- Documentation tone, site structure, and prose style may borrow from shadcn when useful, but they are not architectural requirements.

### 3. Tooling Derived from the Same Descriptors

- TypeScript IntelliSense is a downstream artifact of:
  - tokens;
  - styling;
  - primitives;
  - components.
- Source-authored JSDoc and exported types should provide the documentation surface directly instead of a dedicated `src/docgen` module.

## Terminal Interaction Model

### 1. No Browser Accessibility or Pointer Vocabulary

- `inkwind` targets terminal rendering, not the browser DOM.
- Do not plan browser-first props or semantics such as:
  - `aria-*`;
  - pointer states;
  - click handlers;
  - hover states driven by a mouse cursor.
- Public component contracts should prefer terminal-native names and state:
  - `invalid` instead of `aria-invalid`;
  - `onPress` instead of `onClick`;
  - `selected` / `focused` runtime state instead of pointer hover bookkeeping.

### 2. Keyboard-First Navigation Is the Default

- All interactive component families should assume keyboard input as the primary control path.
- Shared runtime behavior should standardize:
  - arrow-key navigation for ordered collections;
  - `Tab` / `Shift+Tab` when a flow wants focus traversal instead of roving selection;
  - `Enter` as the default activation key;
  - `Space` only where the widget semantics benefit from it, such as toggles and checkboxes;
  - `Escape` for dismissal and back-out flows.

### 3. Selected Visual State Replaces Mouse Hover

- Terminal UIs still need a nearby affordance for "this is the item you are about to trigger".
- For action-oriented widgets, the selected item should render with the same visual treatment that a browser library might call `hover`.
- Components should model this as typed state from the runtime focus/selection system rather than as an uncontrolled visual pseudo-state.

### 4. Activation Semantics Must Be Shared

- Buttons, menu items, tabs, commands, and similar controls should activate through a shared keyboard interaction contract.
- The planned package surface should converge on concise handlers such as:
  - `onPress`
  - `onToggle`
  - `onSelect`
- Component-local ad hoc key handling should be avoided when a shared runtime action model can own it.

## Positioning and Geometry Model

### 1. Typed Positioning Exists at the Primitive Level

- `inkwind` should support typed layout positioning directly in the package plan:
  - `position: "relative" | "absolute"`
  - edge offsets such as `top`, `right`, `bottom`, `left`
  - inset shorthand where it improves authoring clarity
- These fields belong to the typed primitive/style pipeline, not to legacy string utilities.

### 2. Runtime Owns Geometry and Placement

- Geometry and placement should be first-class runtime responsibilities from this plan onward.
- The runtime should own:
  - registration of measurable anchors and overlays;
  - measured anchor bounds;
  - measured overlay bounds;
  - viewport size snapshots;
  - geometry caches and invalidation;
  - placement resolution;
  - collision handling and fallback placement order;
  - overlay layer ordering.
- Components should declare placement intent, while runtime services resolve concrete overlay coordinates.

### 3. Anchored Overlays Are Part of the Core Plan

- Anchored `Popover` and `Tooltip` behavior should not be treated as a delayed stretch goal.
- The first real overlay architecture should already assume:
  - preferred side and alignment;
  - gap and offset;
  - viewport clamping;
  - fallback side switching;
  - focus-safe open and close behavior.

### 4. Styling Compiler and Runtime Bridge Ink Layout and Measurement

- Ink and Yoga already expose the low-level positioning model.
- The architecture should explicitly rely on compiler/runtime abstractions that bridge:
  - Ink absolute/relative layout props;
  - measured element dimensions;
  - terminal viewport coordinates;
  - anchor-relative overlay placement.
- The seam is explicit:
  - runtime registers geometry participants, owns snapshot caches, and decides when placement must recompute;
  - runtime performs renderer-specific measurement reads directly and owns final placement coordinates;
  - the styling compiler owns final Ink-facing emission for typed style and recipe output;
  - components never call renderer measurement APIs directly.
- Higher-level component plans should build on those abstractions instead of inventing local positioning logic.

## Error Handling

### 1. `packages/inkwind` Uses `neverthrow` End-to-End

- The library workspace should use `neverthrow` across all fallible internal boundaries.
- Sync operations should prefer `Result<T, E>`.
- Async operations should prefer `ResultAsync<T, E>`.
- The `examples` workspace does not need its own neverthrow infrastructure and should stay simpler.

### 2. `AppError` Is the Error Payload, Not `Err`

- `Err<T, E>` from neverthrow is a result container branch, not a domain error base class.
- `AppError` should remain the canonical error payload type carried inside `Result` and `ResultAsync`.
- The package should standardize on aliases such as:
  - `type AppResult<T, E extends AppError = AppError>`
  - `type AppResultAsync<T, E extends AppError = AppError>`

### 3. Every Module Owns a Narrow Error Type

- Each top-level subsystem and each component family with real fallible workflows should define its own local error code union and error type.
- The rule is:
  - every major area keeps a local `types.ts`;
  - only top-level subsystems and component families with meaningful fallible boundaries keep a local `errors.ts`;
  - leaf folders that only forward typed descriptors or pure view helpers should reuse the nearest owning module error surface.
- Module errors extend the shared `AppError` shape with narrow `module`, `code`, and `context` contracts.

### 4. Boundary Adapters Still Matter

- Neverthrow does not remove the need for error-boundary adapters.
- Small coercion helpers are still useful for:
  - converting `unknown` into `AppError`;
  - wrapping throwy APIs with `Result.fromThrowable`;
  - wrapping promises with `ResultAsync.fromPromise`.
- This is separate from renderer architecture decisions and does not imply a dedicated `src/adapters` directory.

### 5. Renderer Adapters Still Matter

- Compiler- and runtime-owned Ink integration still matters even without a dedicated adapter directory.
- Basing the package on neverthrow does not eliminate renderer-specific validation and measurement work.
- Ink emission and measurement failures should return typed compiler/runtime results instead of throwing.

## Performance Model

### 1. Compile Once, Reuse Aggressively

- Normalize typed style inputs before cache lookup.
- Cache keys should be based on normalized descriptor identity rather than raw object reference.
- Cache:
  - normalized input;
  - resolved descriptor sets;
  - emitted Ink props;
  - recipe outputs.
- Invalidation should happen only when descriptor inputs, token references, runtime capability mode, or placement-relevant geometry snapshots change.

### 2. Stable Runtime Store

- Keep a stable runtime object in provider context.
- Use selector-based subscriptions instead of broad context invalidation.
- Subscription boundaries should stay split by concern:
  - focus and ordered-collection state;
  - overlay open/close state;
  - geometry snapshots and placement outputs;
  - animation scope state.

### 3. Structural Sharing

- Reuse emitted prop objects when semantics did not change.
- Reuse recipe results for common variant signatures.
- Reuse animation state for grouped animations where safe.

### 4. Animated Leaf Isolation

- Keep frame updates at the leaves.
- Avoid rerendering parent layout trees for local animation changes.

## Structural Guidance

- `packages/inkwind` is the publishable package boundary.
- The `examples` workspace must consume the `inkwind` package surface, not deep internal files.
- Component folders should be easy to scan and close to shadcn expectations:
  - family-first grouping;
  - typed recipes;
  - predictable exports;
  - local type ownership.
- Public power-user hooks and selector helpers may be exported, but they should stay runtime- and descriptor-oriented rather than leaking renderer details or broad internal stores.

## Tasks

### Phase 1. Foundation and Errors

- Land the shared low-level helpers and the package-wide neverthrow/AppError contracts first.

### Phase 2. Tokens, Styling, and Styling Compiler

- Build the typed token vocabulary, typed `style` model, and the small styling compiler on top of the error foundation.

### Phase 3. Runtime and Primitives

- Land the stable runtime, geometry/placement services, typed primitives, and styling-compiler-backed Ink emission next.

### Phase 4. Component Families

- Build installable widgets on top of primitives, recipes, and shared runtime services, including anchored overlays.

### Phase 5. Examples Workspace

- Rebuild the showcase as a real consumer app under `examples`.

### Phase 6. Source-Authored JSDoc and Docs Wiring

- Add source-authored JSDoc plus showcase/docs extraction after the core contracts are stable.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and write JSDoc alongside implementation instead of as a later docgen pass.
- Document exported types, public helpers, descriptor tables, and non-obvious runtime/compiler seams.
- Keep names aligned with the owning symbols and files, such as `InkwindTheme`, `createRuntime`, `compileStyle`, and `PlacementRequest`.
- Prefer dynamic type references that point at real exported types instead of restating shapes manually.

## Unit Testing Strategy

- Use [testing_guide.md](./testing_guide.md) as the shared unit-test guide and keep [TESTING.md](../TESTING.md) as the execution rulebook.
- All runnable library unit tests stay under `packages/inkwind/tests/unit/**`.
- Every major `packages/inkwind/src/<area>` directory should mirror into:
  - `packages/inkwind/tests/unit/<area>/**`
  - `packages/inkwind/tests/setup/fixtures/<area>/**`
- Unit suites should cover pure helpers, module-local state machines, result/error boundaries, compiler-owned Ink emission, and runtime measurement logic.
- Type-level guarantees, package packing, showcase smoke checks, and perf measurements are not unit tests and should stay on `bun run check`, `bun pm pack --dry-run`, `bun run showcase`, and dedicated scenario/perf screens.
- `examples` stays outside the shared library unit tree unless the repository-wide testing contract changes later.

## Acceptance Criteria

- `inkwind` looks and feels like a serious package-first terminal component library.
- neverthrow-based error handling is consistent across the library workspace without leaking unnecessary complexity into `examples`.
- Typed tokens and typed recipes fully replace the future class-string story.
- The repo layout cleanly separates publishable library code from showcase code.
- Component structure, variant typing, and public imports feel close to shadcn, but adapted for Ink instead of the browser DOM.
- Interactive components follow a consistent keyboard-first contract without browser-only `aria` or mouse assumptions leaking into the public API.
- Runtime-owned geometry and placement make absolute dialogs, anchored popovers, and anchored tooltips part of the planned architecture instead of deferred follow-up work.
