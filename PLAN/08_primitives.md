# Primitives Directory Rewrite Plan

## Target Directory

- `src/primitives`

## Rewrite Goal

Create a compact set of installable base primitives that feel as fundamental to terminal UI composition as shadcn base building blocks do on the web, while keeping styling typed, predictable, and cheap to render.

## Proposed Internal Structure

```text
src/primitives/
  box/
  center/
  flex/
  separator/
  spacer/
  stack/
  text/
  index.ts
```

## Responsibilities

- Own the lowest-level installable public components.
- Provide:
  - `Box`
  - `Flex`
  - `Stack`
  - `Text`
  - `Spacer`
  - `Separator`
  - `Center`
- Define primitive-specific props and behavior for:
  - layout;
  - positioning;
  - alignment;
  - spacing;
  - typography;
  - borders;
  - truncation and wrapping.

## Why the Current State Is Outdated

- The current primitive surface is too small and too string-driven for a modern package.
- Layout behavior is scattered across:
  - utility strings;
  - transformer internals;
  - ad hoc component props.
- There is no clean primitive contract separating stylable base components from composed widgets.

## Primitive Model

### 1. Typed Style Field First

- Every primitive should accept a typed `style` field as the preferred styling surface.
- Static style, recipe style, and animation style must resolve through one shared styling compiler path.

### 2. Primitive-Specific Props Where They Matter

- Do not force everything through a generic style object when a semantic prop is clearer.
- Examples:
  - `direction` on `Flex`
  - `gap` on `Stack`
  - `position`, `top`, `right`, `bottom`, `left` on `Box`
  - `truncate`, `wrap`, and `italic` on `Text`
  - `axis` on `Separator`
- These props should still resolve through the same styling compiler path as `style`.

### 3. Predictable Precedence

- Precedence should be explicit:
  - primitive semantic props;
  - typed `style` field;
  - runtime states;
  - animation overlay.
- When semantic props and `style` disagree, primitive semantic props win and the styling compiler should emit a typed diagnostic for the conflict.

## Base Primitive Roadmap

### `Box`

- General-purpose container with border, padding, background, sizing, alignment, and typed positioning support.
- `Box` should be able to act as:
  - a normal flow container;
  - a relative positioning context;
  - an absolutely positioned child for overlay-capable composition.

### `Flex`

- Core layout primitive for row and column composition.
- Needs typed support for:
  - direction;
  - align;
  - justify;
  - grow and shrink;
  - positioned children where Ink/Yoga semantics allow it;
  - a small explicit wrap model only where Ink/Yoga semantics support it cleanly.
- Do not imply full CSS `flex-wrap` behavior in the terminal plan.

### `Stack`

- Opinionated flex convenience primitive optimized for vertical and horizontal spacing.

### `Text`

- Typography primitive with:
  - color;
  - emphasis;
  - wrapping;
  - truncation.

### `Spacer`, `Separator`, `Center`

- Small high-value primitives that remove common layout boilerplate.

## Performance and Rerender Strategy

### 1. Keep Primitives Thin

- Primitives should mostly:
  - normalize props;
  - compile style input;
  - emit styling-compiler-owned Ink props.

### 2. Stable Compilation Boundaries

- Resolve static style input once per normalized signature.
- Cache primitive recipe outputs separately from dynamic state.

### 3. Split Static and Dynamic Paths

- Static layout and typography stay on the cheap path.
- Dynamic states such as focus, selection, and animation subscribe only where needed.

### 4. Text Leaf Optimization

- `Text` should be treated as a hot-path primitive.
- Avoid parent-level rerenders for leaf emphasis changes where a direct leaf subscription is possible.

## Modern TypeScript Plan

- Public props should be explicit `type` aliases.
- Use small prop composition helpers instead of giant base prop bags.
- Use `satisfies` for primitive descriptor tables.
- Keep variant prop unions generated from descriptor definitions rather than handwritten.
- Keep primitive positioning contracts explicit rather than hiding them inside untyped style passthrough.

## Error Handling

- Primitive render functions should not rely on generic throws for normal failure paths.
- `src/primitives/types.ts` and primitive-local `errors.ts` files should define narrow errors for imperative or setup failures such as:
  - invalid primitive descriptor combinations;
  - unsupported primitive runtime states;
  - compiler emission preconditions.
- If a primitive depends on compile output, that work should be completed through `Result` contracts before the render path consumes it.
- Most styling, compiler, and runtime failures should stay owned by their lower layers instead of being re-wrapped as primitive-local errors.

## Proposed Key Exports

- `type BoxProps`
- `type FlexProps`
- `type StackProps`
- `type TextProps`
- `type SeparatorProps`
- `type BoxPositionProps`
- `Box`
- `Flex`
- `Stack`
- `Text`
- `Spacer`
- `Separator`
- `Center`

## Migration Workstreams

### 1. Replace `src/components` Base Pieces

- Move current base building blocks out of the mixed `components` directory into `primitives`.

### 2. Define Primitive Descriptor Contracts

- Formalize which style fields each primitive accepts.
- Generate prop docs and tooling metadata from those contracts.
- Make positioned layout fields first-class on `Box` so higher-level overlays do not depend on ad hoc escape hatches.

### 3. Add Primitive Recipes

- Do not expand primitives into presentational widgets such as cards, panels, badges, labels, or inline code.
- Those belong to component or recipe layers built on top of the structural primitive set.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc to primitive props, primitive descriptors, and any semantic shorthand props.
- Document exported primitive contracts, precedence notes, and layout-specific behavior where code owns it.
- Keep names aligned with the owning symbols, such as `BoxProps`, `TextProps`, and `BoxPositionProps`.
- Prefer dynamic type references to real exported types instead of duplicating primitive prop shapes manually.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/primitives/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/primitives/**`.
- Planned suites:
  - `box.test.ts` with `createBoxPropMergeCases`, `createBoxBorderCases`, and `createBoxPositionCases`
  - `text.test.ts` with `createTextWrappingCases`, `createTextTruncationCases`, and `createTextEmphasisCases`
  - `layout.test.ts` with `createFlexGapCases`, `createStackGapCases`, `createCenterAlignmentCases`, `createSpacerFillCases`, and `createAbsoluteChildLayoutCases`
  - `separator.test.ts` with `createSeparatorCases`
  - `outputs.test.ts` with `createPrimitiveDescriptorResolutionCases`, `createCompiledOutputSharingCases`, and `createLeafUpdateIsolationCases`
  - `errors.test.ts` with `createPrimitiveErrorCases`
- These suites should stay at the prop and descriptor layer with no module mocks and no showcase-style render flows.
- Real terminal rendering snapshots and layout perf belong to showcase/manual verification, not the unit suite.

## Acceptance Criteria

- `src/primitives` becomes the stable installable base layer for the package.
- Base layout and text composition are clearer, more typed, and cheaper than the current string-heavy approach.
- Primitive-level failures are module-owned and typed instead of leaking generic runtime exceptions.
- Higher-level widgets can be built entirely on these primitives without backsliding into ad hoc wrappers.
