# Styling Directory Rewrite Plan

## Target Directory

- `src/styling`

## Rewrite Goal

Create the public styling authoring model for `inkwind`, centered entirely on typed style fields, typed tokens, recipe definitions, and Chalk-backed terminal output.

## Proposed Internal Structure

```text
src/styling/
  compiler/
  normalize/
  recipes/
  types/
  style/
  variants/
  index.ts
```

## Responsibilities

- Define the public style input contracts.
- Own:
  - typed `style` field definitions;
  - recipe inputs;
  - variant schemas;
  - normalization entrypoints;
  - descriptor-facing token resolution contracts;
  - the pure styling compiler that maps typed style plus a resolved theme to Ink props.

## Public API Direction

### 1. Typed `style` Field

- Add a dedicated typed field named `style`.
- Keep the surface terminal-aware instead of CSS-shaped.
- Example categories:
  - `color`
  - `background`
  - `border`
  - `padding`
  - `margin`
  - `gap`
  - `align`
  - `justify`
  - `position`
  - `inset`
  - `wrap`
  - `truncate`
- Text-presentational fields should be expressed as explicit typed properties that eventually compile to Chalk modifiers and color methods instead of bespoke ANSI string fragments.
- `color`, `background`, and border color fields should accept both solid color values and gradient values through one typed union instead of introducing parallel ad hoc props.
- The long-term public API should use one `style` field only.
- If a style field is animatable, that same field should also be allowed to receive a native `MotionValue`-backed value source instead of requiring a separate `animatedStyle` prop.

### 2. No String Styling in the Long-Term API

- Do not plan around magic class strings.
- Do not preserve Tailwind-like utility authoring in the rewrite architecture.
- Delete the current `class` prop as part of the rewrite instead of planning a compatibility bridge.
- Make docs, examples, and generated tooling assume typed fields and typed token values only.
- Chalk template strings may be supported at controlled rich-text escape hatches, but they should not replace the primary typed authoring surface.

### 3. Recipe-Driven Components

- Define recipe contracts for higher-level components:
  - `variant`
  - `size`
  - `tone`
  - `intent`
  - `state`
- Recipe/theme concerns should stay separate from the raw `style` object.
- `highContrast` is not part of this plan and should not appear in the raw style or recipe surface.

### 4. Position Fields Stay Typed and Terminal-Aware

- Primitive-level positioning should be modeled through explicit typed fields, not string-shaped CSS passthrough.
- The styling surface should support terminal-relevant fields such as:
  - `position`
  - `top`
  - `right`
  - `bottom`
  - `left`
  - inset shorthand aliases when they map cleanly to the same descriptor graph
- Anchored overlay placement itself belongs to runtime/component contracts, but the underlying positioned box style still belongs to the typed `style` surface.

### 5. Chalk as the Styling Backend

- The styling compiler should emit Chalk-backed text decoration and color application rather than hand-assembling ANSI codes.
- `style.color`, `style.background`, and border color fields should normalize into one Chalk-capable color contract that already includes both solid and gradient variants without changing the public field names.
- Style normalization should distinguish:
  - named Chalk colors;
  - bright named colors;
  - `ansi256`;
  - `rgb`;
  - `hex`;
  - modifier-only text emphasis.
- Typography-oriented fields should map onto Chalk's documented modifier set:
  - `bold`
  - `dim`
  - `italic`
  - `underline`
  - `overline`
  - `inverse`
  - `hidden`
  - `strikethrough`
  - `visible`
- Keep package-owned Chalk instances instead of mutating the shared default Chalk export in reusable code.

### 6. Controlled Chalk-Template Authoring

- `chalk-template` should be treated as a rich-text authoring helper, not as a replacement for typed `style` objects.
- If exposed publicly, prefer tagged-template helpers created through `makeTaggedTemplate(packageChalk)` so interpolated values have their braces escaped automatically.
- Treat raw `template(string)` usage as an internal or expert-only path because Chalk-template leaves input escaping to the caller there.
- Limit template authoring to text-bearing content or text-oriented helper APIs instead of allowing arbitrary parser strings across every field in the style object.
- Template support should preserve the full Chalk chain syntax, including:
  - chained modifiers such as `bold.underline`
  - color functions such as `rgb(255,131,0)`
  - foreground hex shorthand such as `#ABCDEF`
  - background hex shorthand such as `#:123456`
  - combined foreground/background hex syntax such as `#ABCDEF:123456`
- Nested template blocks should explicitly support Chalk-template's style negation semantics using `~style` so inherited emphasis can be turned off in subranges when rich text is nested.
- Any template-aware public helper should be bound to the same package-owned Chalk instance strategy as the rest of the styling compiler so color level and fallback behavior stay coherent.

### 7. Gradient-Capable Style Values

- This should be implemented in `src/styling/gradient`.
- `gradient-string` should be treated as the reference surface for gradient generation, but Inkwind needs a richer typed wrapper because gradients must work on text, borders, and backgrounds instead of only plain strings.
- Add a first-class `GradientValue` branch to the color-field unions used by:
  - text color;
  - background color;
  - border color.
- The normalized gradient contract should support:
  - custom stop arrays;
  - optional stop positions;
  - `rgb` interpolation;
  - `hsv` interpolation;
  - `hsvSpin: 'short' | 'long'`;
  - preset aliases backed by token registries;
  - multiline behavior when text spans multiple lines.
- Style APIs should prefer explicit typed gradients over accepting every TinyColor input shape directly. Upstream permissive parsing is a useful ingestion layer, but the public Inkwind surface should stay inspectable and editor-friendly.
- Provide direct access to the built-in `gradient-string` preset families through typed aliases or token references, but avoid the deprecated namespace access pattern on the default gradient function.
- Plan a shared gradient sampler so text, borders, and backgrounds all use the same stop interpolation logic instead of each subsystem wrapping `gradient-string` independently.
- Because `gradient-string` currently skips whitespace for single-line strings but colors every character in `multiline()`, Inkwind must define whitespace behavior explicitly rather than inheriting that inconsistency by accident.
- A more capable Inkwind gradient surface should distinguish:
  - line distribution strategy such as repeat-per-line versus continuous-across-lines;
  - whitespace policy such as skip versus paint, with `skip` as the default for text gradients;
  - target strategy such as text glyphs versus border cells versus background fill cells.

### 8. Ink-Aware Gradient Application

- `ink-gradient` is a useful reference for child segmentation, but it should not become the entire Inkwind styling model.
- The wrapper approach from `ink-gradient` does demonstrate two useful defaults:
  - multiple sibling `<Text>` nodes should be able to remain separate gradient sequences to preserve layout inside column-oriented boxes;
  - a single string or one `<Text>` containing `\n` should be able to opt into a continuous multiline gradient.
- It also shows a practical recursion pattern for walking Ink children:
  - buffer adjacent plain text nodes;
  - recurse through `Box` descendants to preserve structure;
  - transform text-bearing leaves intentionally instead of flattening the whole subtree blindly.
- Inkwind should explicitly outgrow `ink-gradient` in three areas:
  - borders must be gradient-capable, not just text descendants;
  - background fill cells must be gradient-capable, not just foreground glyphs;
  - layered style metadata must survive gradient application instead of being discarded.
- `ink-gradient` currently strips ANSI before recoloring. Inkwind should avoid a strip-and-repaint architecture because it would erase existing Chalk modifier intent and make structured composition fragile.
- Do not plan a dedicated `<Gradient>` wrapper if the typed `style` surface already covers gradient authoring on `color`, `background`, and `border.color`.

## Why the Current State Is Outdated

- Authoring is too dependent on magic strings today.
- There is no first-class typed object surface for IDEs.
- Variants and recipes do not exist as a formal package concept.

## TypeScript Strategy

- Export explicit types:
  - `BoxStyle`
  - `FlexStyle`
  - `TextStyle`
  - `StyleInput<TTarget>`
  - `VariantInput<TRecipe>`
- Use `satisfies` for recipe definitions and field metadata.
- Use discriminated unions where style fields have mutually exclusive modes.
- Make positioning fields explicit enough that `relative` and `absolute` combinations are validated at the type and normalization layers.
- Add discriminated color value unions that can represent all Chalk-supported color entrypoints without widening everything to arbitrary strings.
- Keep modifier groupings typed so unsupported combinations can be rejected or downgraded during normalization with explicit diagnostics.
- If a public rich-text helper is added, model it as an explicit typed helper or branded fragment type rather than letting arbitrary parser strings leak into every text prop with a bare `string` type.
- Add a discriminated `GradientValue` shape that is explicit about preset versus custom stops so gradient-bearing style fields remain strongly typed and serializable.
- Public `style` types should distinguish between:
  - resolved static style values used by normalization and compile internals;
  - resolvable public style values that may carry native `MotionValue<T>` values on animatable fields.
- Do not widen every field mechanically. Structural fields such as layout mode toggles should remain static-only if live Motion values would make compilation or layout semantics unstable.
- If a local mapped helper is useful for implementation, keep it internal. The public-facing type story should reference Motion's real types directly.

## Error Handling

- Style normalization, recipe validation, and field parsing should return `Result` values with `StylingError` payloads.
- `src/styling/types.ts` should own:
  - `StylingErrorCode`
  - `StylingError`
  - style-level result aliases
- `src/styling/errors.ts` should own typed factories for:
  - invalid field values;
  - conflicting style modes;
  - missing token aliases;
  - unsupported recipe state.
- Public typed style ergonomics should stay IDE-friendly, but failure paths should still be fully typed instead of throwing.
- Style results should be normalized and cached before render-sensitive leaf emission so component render code consumes already-validated descriptors plus optional dev diagnostics instead of branching on results inline.
- Distinguish invalid typed authoring from runtime terminal capability changes: invalid style shapes are errors, but truecolor-to-ansi fallback is normal Chalk behavior and should not be modeled as a failure.
- If Inkwind wraps Chalk-template parsing, convert its parser failures into typed styling errors for:
  - unknown style names;
  - invalid function arguments;
  - extraneous closing braces;
  - missing closing braces;
  - misuse of raw string template helpers that require caller escaping.
- If Inkwind wraps or normalizes `gradient-string`, convert invalid gradient inputs into typed styling errors for:
  - missing colors;
  - malformed stop arrays;
  - unsupported interpolation values;
  - unsupported `hsvSpin` values;
  - gradient targets that cannot be rendered on the chosen surface.
- If a non-animatable style field receives a `MotionValue`, fail through a typed styling or animation error instead of silently accepting impossible live values.

## Performance Strategy

### 1. Normalize Early

- Normalize typed style fields before the styling compiler entrypoint.
- Canonicalize:
  - spacing shorthand;
  - semantic color roles;
  - border defaults;
  - positioning shorthand;
  - variant defaults;
  - boolean flags;
  - Chalk color-model defaults.
  - template-fragment metadata when rich text helpers are used.
  - gradient interpolation defaults.
  - gradient whitespace policy defaults.
  - multiline gradient defaults.
- Split the public `style` object into:
  - static resolved fields that can be compiled immediately;
  - animated field subscriptions that must be snapshotted before compile.

### 2. Stable Input Keys

- Generate deterministic normalized keys for:
  - style objects;
  - recipe combinations.
- Cache resolved Chalk builder chains by normalized style key so repeated renders reuse the same terminal-style pipeline.
- Cache sampled gradient palettes by normalized gradient descriptor plus target width or cell count so repeated border and background draws do not resample the same gradient every render.
- Cache the static portion of unified `style` input independently from animated snapshots so Motion-driven updates only recompute the fields that actually changed.

### 3. Avoid Render-Time Shape Churn

- Encourage stable style objects through:
  - readonly types;
  - normalization caches;
  - explicit recipe defaults.
- Encourage tagged template helpers and static rich-text builders to be created at module scope so Chalk-template parsing is not repeated unnecessarily on hot render paths.
- When gradientizing component subtrees, keep segmentation rules deterministic so React reconciliation can reuse node structure instead of rebuilding ad hoc transformed fragments every render.

## Internal Subsystems

### `style/`

- Typed field contracts and token-aware helpers.
- Own Chalk-capable color and modifier value types, but not the Chalk instance lifecycle.
- Own any text-fragment helper types that let rich content carry typed styling metadata without collapsing back to ad hoc parser strings.
- Own gradient value types and target-aware gradient helper metadata.
- Own the public resolvable-style type layer that allows native `MotionValue<T>` only on fields that are intentionally animatable.

### `recipes/`

- Shared recipe descriptor format.

### `variants/`

- Variant schemas and generated unions.

### `normalize/`

- Canonicalization and defaulting.
- There is intentionally no `selectors/` subsystem in the styling plan; selector logic belongs to runtime state or descriptor consumption elsewhere, not to raw styling ownership.
- If template helpers are supported, normalization should keep them separate from plain strings so parser-backed rich text is handled intentionally rather than by accident.
- Gradient normalization should convert preset aliases, custom stops, interpolation options, and multiline flags into one canonical descriptor before compilation.
- Normalization should also separate "continuous text flow" from "per-node layout-preserving flow" so Ink tree traversal decisions are made explicitly instead of being inferred from arbitrary child shapes at render time.
- Normalization should operate on resolved style snapshots, not directly on `MotionValue` instances.

## Styling Compiler

- Keep the compiler inside `src/styling/compiler` as a small pure styling submodule.
- It owns the final resolution seam from:
  - typed `style`;
  - semantic primitive props;
  - recipe output;
  - active `InkwindTheme`
  into canonical Ink-facing props.
- It should:
  - apply explicit precedence;
  - validate target-specific constraints;
  - emit stable readonly compile output;
  - surface typed diagnostics and typed failures.
- It should also:
  - route all foreground/background/modifier application through reusable Chalk instance adapters;
  - preserve enough structured metadata that text, borders, and backgrounds can share the same color-resolution pipeline;
  - keep stdout/stderr renderer concerns injectable instead of hardcoding one global style engine.
- It should be able to consume optional Chalk-template-derived rich text fragments without forcing every component to parse templates itself.
- It should apply gradients through a shared sampler that can target:
  - text glyph sequences;
  - border rune sequences;
  - background fill cells.
- It should not blindly proxy `gradient-string`'s string-only helpers for non-text surfaces because box backgrounds and borders need layout-aware cell painting.
- It should not rely on `strip-ansi`-style prepasses as its core composition model. Structured style metadata should survive until the final compile stage.
- If child-tree traversal helpers are added, they should preserve Ink layout semantics similarly to `ink-gradient`'s Box-aware recursion, but the actual gradient rendering should still flow through the shared compiler.
- It should not consume raw `MotionValue` objects directly. A pre-compile animation bridge should resolve live style fields into stable snapshots and then pass plain values into the compiler.
- It should not own:
  - theme loading or provider lifecycle;
  - config discovery or file IO;
  - geometry measurement;
  - overlay placement or collision handling.
- Runtime owns active-theme storage and swapping, which means future config-backed custom themes can flow through the same compile contracts without changing the compiler surface.
- Chalk is a cross-cutting dependency here, but it is not a reason to merge `src/styling` into `src/theme`. Styling still owns authoring and compilation; theme still owns semantic values and runtime selection.
- Tests for this submodule belong under `packages/inkwind/tests/unit/styling/compiler/**` with fixtures under `packages/inkwind/tests/setup/fixtures/styling/compiler/**`.

## Migration Workstreams

### 1. Introduce Style Field Types

- Start with primitives:
  - `Box`
  - `Flex`
  - `Stack`
  - `Text`

### 2. Add Recipe Model

- Use recipes for:
  - `Button`
  - `Badge`
  - `Alert`
  - `Tabs`
  - `Dialog`

### 3. Align Examples and Docs

- Rewrite examples and docs around typed tokens and typed fields instead of string utility demos.
- Document the Chalk-backed color model explicitly so users understand that typed style values get terminal-appropriate fallback automatically rather than needing to author multiple ANSI layers themselves.
- When documenting rich text, prefer tagged Chalk-template examples over raw parser strings so the docs reinforce the safer escape model.
- Document gradient presets, custom stop arrays, multiline behavior, and whitespace policy explicitly so authors know whether gradients follow glyphs, lines, or filled cells.
- Document that gradient authoring lives on the normal `style` fields and that text-gradient whitespace defaults to `skip`.
- Document native `MotionValue` support on the same `style` field rather than teaching a separate `animatedStyle` prop in the long-term API.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc to exported style types, recipe descriptors, normalization helpers, and field registries.
- Document the nested `style` contract, token-aware field semantics, and recipe definitions where implementation code owns them.
- Keep names aligned with the owning symbols, such as `BoxStyle`, `StyleInput`, and `createRecipe`.
- Prefer dynamic type references to real exported types instead of duplicating style shapes in prose.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/styling/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/styling/**`.
- Planned suites:
  - `normalize.test.ts` with `createStyleNormalizationCases` and `createStyleCanonicalizationCases`
  - `positioning.test.ts` with `createPositionFieldCases` and `createInsetCanonicalizationCases`
  - `recipes.test.ts` with `createRecipeDefaultCases`, `createVariantMergeCases`, and `createCompoundVariantCases`
  - `resolution.test.ts` with `createTokenResolutionCases` and `createMissingStyleTokenCases`
  - `errors.test.ts` with `createStylingErrorCases`
- Add Chalk-oriented fixtures for:
  - named versus truecolor normalization;
  - modifier-chain canonicalization;
  - cache-key stability for equivalent Chalk color expressions;
  - terminal-capability fallback that remains non-error behavior.
- Add Chalk-template fixtures for:
  - tagged-template escaping of interpolated braces;
  - nested `~style` negation behavior;
  - hex shorthand parsing for foreground and background;
  - parser error adaptation into `StylingError`.
- Add gradient fixtures for:
  - preset alias normalization;
  - custom stop-position normalization;
  - `rgb` versus `hsv` interpolation behavior;
  - whitespace skip versus paint behavior;
  - multiline repeat versus continuous behavior;
  - gradient sampling across text, border, and background targets.
- Add Ink-tree fixtures for:
  - sibling `<Text>` nodes that must preserve vertical layout;
  - one multiline `<Text>` node that should stay continuous;
  - `Box` descendants whose structure must be preserved while text is gradientized;
  - existing style metadata that must survive gradient application without ANSI stripping.
- These suites should exercise plain normalization and recipe helpers directly with no module mocks.
- Public prop inference and generated declaration readability belong to `bun run check`, not to runtime unit tests.

## Acceptance Criteria

- Typed style fields become the only planned authoring surface.
- Styling failures are expressed through local neverthrow-based contracts rather than generic validation exceptions.
- Recipe and variant metadata are first-class citizens instead of ad hoc component-local logic.
- The long-term styling direction is fully typed, token-driven, Chalk-backed, gradient-capable across text, borders, and backgrounds, and animation-capable through the same `style` field on animatable properties.
