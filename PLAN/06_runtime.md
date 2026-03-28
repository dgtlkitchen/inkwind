# Runtime Directory Rewrite Plan

## Target Directory

- `src/runtime`

## Rewrite Goal

Create a runtime layer that minimizes rerenders, isolates mutable state, and provides a stable provider model for primitives, composed components, focus systems, and animation.

## Proposed Internal Structure

```text
src/runtime/
  collections/
  focus/
  geometry/
  overlays/
  provider/
  selectors/
  services/
  state/
  subscriptions/
  index.ts
```

## Responsibilities

- Own runtime state and service orchestration.
- Provide:
  - `InkwindProvider`;
  - runtime creation;
  - typed theme loading from provider props, consumer overrides, and future config-backed sources, with fallback to the built-in default theme;
  - focus tree for shared navigation flows;
  - overlay state, placement resolution, and viewport snapshots;
  - selector-based subscriptions where shared coordination is required;
  - keyboard event routing for shared interactive widgets only when they opt into runtime coordination.

## Why the Current State Is Outdated

- Context currently carries too much semantic meaning.
- Shared state is not organized around rerender containment.
- Focus, collection, and future overlay/menu coordination do not have a formal home.
- Geometry and placement are not yet modeled as shared runtime concerns.

## Runtime Model

### 1. Stable Provider Object

- Provider context should expose a stable runtime/service container.
- Mutable state should live in stores, not directly in context values.

### 2. Selector-Based Subscriptions

- Prefer `useSyncExternalStore`-style selectors for hot state.
- Context should provide access to stores, not broadcast state snapshots to entire subtrees.

### 3. Service-Oriented Boundaries

- Split runtime concerns into services:
  - focus service;
  - geometry service;
  - keyboard service;
  - overlay service;
  - placement service;
  - collection service;
  - theme service.
- The styling compiler and animation remain separate subsystems; runtime should own the active theme and pass it into styling resolution without absorbing compiler logic into runtime services.

## Performance and Rerender Strategy

### 1. Keep State Close to the Leaves

- Only components that need dynamic state should subscribe.
- Static primitives should remain close to pure wrappers.

### 2. Prevent Context Churn

- Never rebuild provider values on every render without need.
- Memoize services once.
- Keep caches and registries stable across subtree renders.

### 3. Selector Precision

- Subscribe to:
  - one field;
  - one collection item;
  - one focus target;
  - one animation state;
  not whole runtime objects.

### 4. Transition-Friendly Updates

- Use React 19-friendly patterns for non-urgent updates.
- Runtime should prefer deferred updates broadly where the user experience benefits from smoother rendering.
- Immediate synchronous commits should be reserved for only the small set of cases that would otherwise break correctness.

## Focus and Collection Model

- Runtime should stay local-first:
  - keep ephemeral input text, inline draft state, and view-only toggles inside the component by default;
  - centralize only focus, ordered collection state, shared selection state, overlays, placement, and keyboard routing that coordinates multiple participants.
- Build first-class support for:
  - roving focus;
  - item registration;
  - ordered collections;
  - selected item state;
  - overlay dismissal.
- Reuse these systems across:
  - menus;
  - command palettes;
  - radio groups;
  - tabs;
  - select/combobox.
- Treat keyboard navigation as the default interaction contract:
  - arrow keys move within ordered collections;
  - `Enter` activates the selected item;
  - `Space` toggles where applicable;
  - `Escape` dismisses overlays or exits nested interaction scopes.
- Do not build mouse or pointer assumptions into runtime services.
- For action collections, the selected item should expose a derived visual state that components can render as their hovered appearance.

## Geometry and Placement Model

### 1. Runtime Measures Real Layout

- Runtime geometry should be based on real Ink layout results, not guessed dimensions.
- Use runtime-owned measurement helpers around Ink refs and `measureElement(...)` after render to collect:
  - anchor width and height;
  - overlay width and height;
  - viewport width and height;
  - parent-relative layout context where needed.
- The measurement bridge is runtime-direct in the current plan rather than a separate adapter abstraction.

### 2. Anchors and Overlays Register Into Shared Stores

- Anchored components should register:
  - anchor identity;
  - overlay identity;
  - preferred placement;
  - alignment;
  - gap and offset;
  - collision policy.
- The runtime should maintain shared geometry snapshots instead of forcing each popover, tooltip, or dialog to measure and resolve itself in isolation.

### 3. Placement Resolution Is a Runtime Service

- The placement service should resolve requested placement into concrete overlay coordinates.
- It should support:
  - side selection;
  - alignment;
  - viewport clamping;
  - fallback side switching;
  - centered modal placement;
  - corner and edge placement for floating alerts or notifications.
- Anchored `Popover` and `Tooltip` placement should be part of the first overlay-capable runtime plan, not deferred.

### 4. Recompute on Geometry Changes

- Placement should recompute when:
  - anchors mount or unmount;
  - overlay content size changes;
  - viewport dimensions change;
  - relevant layout containers rerender into different bounds.
- Recompute work should stay scoped to geometry consumers instead of invalidating unrelated UI trees.

## Provider Strategy

- Keep `InkwindProvider` as the single top-level runtime boundary by default.
- Allow nested providers only where they are semantically useful:
  - explicit nested theme scope with a typed `InkwindTheme`;
  - isolated testing;
  - intentionally isolated runtime trees.
- Keep one overlay/geometry root per provider scope unless a subtree truly needs isolated placement behavior.
- `InkwindProvider` should accept a fully typed theme object, support future config-backed theme loading upstream, and fall back to the built-in default theme when none is supplied.

## TypeScript Strategy

- Explicit runtime types:
  - `Runtime`
  - `RuntimeStore<T>`
  - `Selector<TState, TValue>`
  - `FocusNode`
  - `CollectionEntry`
- Add typed keyboard/runtime contracts instead of leaking raw terminal key handling through component props:
  - `KeyBinding`
  - `PressIntent`
  - `SelectionState`
- Add explicit geometry and placement contracts:
  - `Rect`
  - `ViewportRect`
  - `AnchorId`
  - `OverlayId`
  - `Placement`
  - `PlacementRequest`
  - `PlacementResult`
  - `GeometrySnapshot`
- Avoid passing giant inferred object types through public APIs.

## Error Handling

- Runtime services should use `ResultAsync` for fallible async work and `Result` for sync boundary checks.
- `src/runtime/types.ts` should own:
  - `RuntimeErrorCode`
  - `RuntimeError`
  - runtime result aliases
- `src/runtime/errors.ts` should own module-local factories for:
  - provider setup failures;
  - focus-tree inconsistencies;
  - collection registration conflicts;
  - overlay state violations;
  - missing anchor geometry;
  - unresolved placement fallback.
- Hook render paths should not create or propagate fresh errors on every render; fallible setup should happen in service creation or imperative operations before render.

## Tasks

### 1. Replace Context-Only Runtime

- Move from implicit context state to explicit runtime services and stores.

### 2. Add Focus Infrastructure

- Build shared focus/collection runtime before shipping many composed widgets.

### 3. Add Geometry and Placement Infrastructure

- Centralize measurement, anchor registration, placement resolution, and overlay layering before overlay-heavy components land.

### 4. Add Keyboard Interaction Infrastructure

- Centralize terminal key routing and activation semantics only for components that opt into shared navigation behavior before the wider action/navigation component families land.

### 5. Add Runtime Benchmarks

- Measure rerenders and subscription fanout in examples stress pages.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc to runtime stores, provider contracts, theme APIs, geometry types, and shared interaction services.
- Document exported runtime hooks/selectors, theme-loading contracts, and any non-obvious store or placement behavior.
- Keep names aligned with the owning symbols, such as `InkwindProvider`, `InkwindTheme`, `PlacementResult`, and `useRuntimeSelector`.
- Prefer dynamic type references to real exported types instead of restating runtime state shapes in prose.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/runtime/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/runtime/**`.
- Planned suites:
  - `provider.test.ts` with `createProviderLifecycleCases` and `createCacheConfigurationCases`
  - `subscriptions.test.ts` with `createSelectorSubscriptionCases` and `createIsolatedUpdateCases`
  - `focus.test.ts` with `createFocusOrderingCases`, `createCollectionRegistrationCases`, and `createSelectionHoverStateCases`
  - `geometry.test.ts` with `createMeasurementRegistrationCases`, `createViewportSnapshotCases`, and `createGeometryInvalidationCases`
  - `keyboard.test.ts` with `createArrowNavigationCases`, `createEnterPressCases`, `createSpaceToggleCases`, and `createEscapeDismissCases`
  - `placement.test.ts` with `createAnchorPlacementCases`, `createPlacementFallbackCases`, `createViewportClampCases`, and `createCenteredDialogCases`
  - `overlays.test.ts` with `createOverlayRestoreCases`, `createDismissalCases`, and `createOverlayLayeringCases`
  - `errors.test.ts` with `createRuntimeErrorCases`
- Prefer pure store and service tests. If a runtime collaborator must be asserted, use `spyOn(...)` on the local abstraction and assert the nested calls explicitly.
- Rerender fanout and stress behavior belong to showcase/perf screens, not the unit suite.

## Acceptance Criteria

- The runtime stops broad rerenders from propagating through the tree.
- Runtime failure paths are typed and contained behind neverthrow-based service boundaries.
- Focus and collection systems become reusable shared infrastructure when shared coordination is actually needed.
- The provider model scales to a full component library without hidden state coupling.
- Shared keyboard navigation and activation semantics are available from runtime without forcing every interaction detail into centralized state.
- Runtime-owned geometry and placement make anchored overlays a core capability instead of a later add-on.
