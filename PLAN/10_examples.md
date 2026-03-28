# Examples Workspace Rewrite Plan

## Target Directory

- `examples`

## Rewrite Goal

Create a private workspace that acts as a real package consumer, living documentation surface, component gallery, and performance lab.

## Proposed Internal Structure

```text
examples/
  app/
  blocks/
  pages/
  perf/
  state/
  index.tsx
  package.json
```

## Responsibilities

- Own the internal example application used for:
  - documentation;
  - component discovery;
  - performance validation;
  - visual and interaction regression exercises.
- Consume the public package surface like a real user would.
- Avoid:
  - deep imports from internal `src/**` modules, use the linked `inkwind` package;
  - publishable runtime code;
  - showcase-only helpers leaking back into the library workspace.

- A proper showcase should prove:
  - the installable API surface is coherent;
  - components compose well together;
  - performance remains acceptable under stress;
  - typed style fields and recipes feel good in real usage.

## Consumer Model

### 1. Workspace Consumer First

- The showcase must import from `inkwind` or the workspace package alias.
- It should not bypass awkward APIs with deep internal imports.

### 2. Showcase as a Product Surface

- Use the showcase to validate:
  - primitives;
  - component families;
  - recipes and variants;
  - animation presets;
  - theme and token semantics;
  - geometry and placement behavior.
- The theming contract to prove is:
  - built-in default theme through `InkwindProvider`;
  - one consumer-supplied typed `InkwindTheme` loaded through the same provider API.

## Current-to-Target Layout Map

- The rewrite should document the migration from the current example tree explicitly:
  - current demo screens in `examples/components/*` move into `examples/pages/*`;
  - reusable showcase widgets such as prop tables, demo frames, and comparison grids move into `examples/blocks/*`;
  - app shell wiring, routing/navigation state, and top-level provider setup move into `examples/app/*`;
  - local example state helpers and consumer-side data builders move into `examples/state/*`;
  - ad hoc `examples/lib/*` helpers should be split between `app/*`, `blocks/*`, and `state/*` by ownership instead of surviving as a generic helper bucket.

## Error Handling Policy

- `examples` intentionally does not need the full neverthrow architecture.
- The showcase should stay simple and consume already-handled library surfaces.
- If an example needs local error handling, plain lightweight control flow is fine.
- Do not mirror `src/errors`, module-local error factories, or package-wide result aliases into the examples workspace.

## Showcase Sections

### `pages`

1. Design every showcased primitive/component with component names and different and displayed props to showcase capabilities of each component.
2. Examples should reach from simple to medium to complex

- Route-like screens for:
  - inspecting ALL primitives
  - components;
  - recipes;
  - tokens;
  - animation;
  - performance diagnostics.

### `blocks`

- Reusable documentation blocks:
  - prop tables;
  - state diagrams;
  - example panels;
  - variant comparison grids;
  - benchmark summaries.

### `perf`

- Dedicated performance harnesses for:
  - large lists;
  - large tables;
  - tab systems;
  - animated dashboards;
  - command palettes;
  - anchored popovers and tooltips;
  - text-heavy status streams.

## Performance and Rerender Strategy

### 1. Treat `examples` as a Benchmark Client

- Deliberately exercise worst-case shapes:
  - many interactive rows;
  - lots of dynamic text;
  - frequent focus movement;
  - active animations;
  - overlay placement recomputation on resize and content changes.

### 2. Render Count Visibility

- Add instrumentation pages that expose:
  - rerender counts;
  - subscription fanout;
  - animation frame pressure;
  - compile cache hit rates.

### 3. Realistic App Composition

- Validate that the runtime holds up under nested layouts and real screen composition, not only isolated snippets.
- Include scenario pages for:
  - anchored popovers attached to moving focus targets;
  - tooltips near viewport edges;
  - centered dialogs plus background overlays;
  - corner-positioned alerts or notification surfaces.

## Modern TypeScript Plan

- Keep showcase state modules isolated from component implementation files.
- Type all examples as consumer code, not privileged internal access.
- Generate prop docs and recipe docs from source JSDoc plus exported types instead of manual duplicated text or a dedicated docgen module.
- The minimum structured docs source contract is:
  - primitive or component name;
  - short description;
  - prop definitions;
  - variant definitions;
  - default values.

## Tasks

### 1. Build Docs Blocks from Source Contracts

- Use source JSDoc plus exported package types to power prop and variant docs inside the showcase.

### 2. Add Performance Labs Early

- Build benchmark and instrumentation pages alongside primitives and core widgets.
- Make geometry and placement behavior visible in the showcase instead of treating it as hidden runtime machinery.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) when writing source-backed docs blocks or extracting package information into showcase views.
- Document showcase-only app helpers and blocks only when they expose reusable local contracts; library API docs should stay owned by the library source itself.
- Keep names aligned with the owning symbols and pages, such as `ThemePreviewPage`, `VariantTableBlock`, and `OverlayScenarioState`.
- Prefer dynamic type references to exported package types instead of manually copying prop tables into example code.

## Acceptance Criteria

- `examples` becomes a real consumer-facing proving ground instead of a demo directory inside the library workspace.
- The showcase validates both API ergonomics and runtime performance.
- The examples workspace stays simpler than the library and does not inherit unnecessary internal error infrastructure.
- Package import ergonomics stay honest because the showcase uses the same surface external users will use.
