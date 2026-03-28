# Tokens Directory Rewrite Plan

## Target Directory

- `src/tokens`

## Rewrite Goal

Replace the current `src/data` flat token lists with a real design-token system that supports installable components, typed style fields, semantic aliases, Chalk-backed terminal rendering, and future animation/color expansion.

## Proposed Internal Structure

```text
src/tokens/
  border/
  color/
  component/
  layout/
  animation/
  spacing/
  text/
  index.ts
```

## Responsibilities

- Own the canonical token vocabulary for the whole package.
- Define:
  - raw scales;
  - semantic aliases;
  - use-case aliases;
  - theme-role aliases;
  - shared component-facing semantic scales only.
- Do not own:
  - family-local recipe variants;
  - runtime collision or placement policy;
  - text-behavior flags such as wrapping and truncation.

## Why the Current State Is Outdated

- Token meaning is spread across arrays, guards, side maps, and case conversions.
- Colors are treated as flat names instead of a real theme/token system.
- There is no clean bridge from tokens to:
  - typed style fields;
  - variants;
  - semantic component states;
  - future high-contrast themes.

## Color System Direction

### 1. Radix-Inspired Structure

- Separate:
  - accent families;
  - gray/neutral families;
  - semantic role aliases.
- Support:
  - raw scale steps;
  - semantic roles like `surface`, `border`, `solid`, `contrast`, `indicator`, `track`;
  - mutable aliases for one canonical package theme with optional runtime overrides later.

### 2. Terminal Reality

- Map roles to terminal-safe output:
  - ANSI base;
  - bright variants;
  - future extended color support;
  - contrast-aware fallbacks where real color depth is limited.
- Treat Chalk as the terminal color engine rather than maintaining a parallel homegrown ANSI mapping layer.
- Model canonical color descriptors so they can target:
  - Chalk named colors;
  - bright named colors;
  - `ansi256`;
  - `rgb`;
  - `hex`.
- Plan one package-owned reusable `new Chalk({level: 3})` authoring instance for optimistic truecolor composition while still relying on Chalk's built-in downsampling when the active terminal only supports 16 or 256 colors.
- Do not mutate the global `chalk.level` in package code. Reusable modules must work through owned Chalk instances because Chalk's README explicitly scopes global `level` mutation to app-local code.
- Keep separate stdout/stderr-aware renderer seams available because Chalk exposes `chalkStderr` and `supportsColorStderr` separately from stdout.

### 3. Chalk-Native Validation and Aliases

- Token validation should reuse Chalk's exported style-name registries where possible:
  - `foregroundColorNames`
  - `backgroundColorNames`
  - `modifierNames`
  - `colorNames`
- Named token aliases should intentionally include Chalk bright-color vocabulary instead of treating bright colors as an afterthought:
  - `blackBright`
  - `redBright`
  - `greenBright`
  - `yellowBright`
  - `blueBright`
  - `magentaBright`
  - `cyanBright`
  - `whiteBright`
- Preserve compatibility aliases that Chalk itself exposes, such as:
  - `gray` and `grey` for `blackBright`
  - `bgGray` and `bgGrey` for `bgBlackBright`
- Token descriptors should store semantic meaning and source color data, but not hold pre-bound component-specific recipe logic.

### 4. Component Roles

- Tokens should support component semantics such as:
  - button tones;
  - alert intent;
  - focus ring;
  - disabled text;
  - muted text;
  - surface elevation.
- `src/tokens/component` should only own shared semantic scales and aliases that multiple families consume.
- Actual recipe descriptors, family-specific variant matrices, and widget-only mappings belong to `src/styling` and `src/components`.

### 5. Gradient Tokens

- Add first-class gradient descriptors instead of treating gradients as opaque strings.
- A gradient token should be able to carry:
  - ordered color stops;
  - optional stop positions from `0` to `1`;
  - interpolation mode;
  - hue-spin policy for HSV interpolation;
  - semantic preset alias name when the gradient comes from a shared registry.
- Mirror the useful public surface of `gradient-string` in the token model:
  - custom stop arrays;
  - `rgb` interpolation;
  - `hsv` interpolation;
  - `short` and `long` HSV spin behavior;
  - named preset aliases.
- Normalize loose authoring inputs into a strict internal descriptor even if upstream `gradient-string` accepts many TinyColor-compatible input formats.
- Ship shared preset aliases for the built-in `gradient-string` families so recipe authors can reference stable names without relying on deprecated `gradient.rainbow`-style property access:
  - `atlas`
  - `cristal`
  - `teen`
  - `mind`
  - `morning`
  - `vice`
  - `passion`
  - `fruit`
  - `instagram`
  - `retro`
  - `summer`
  - `rainbow`
  - `pastel`
- Tokens own gradient color vocabulary and preset registration only.
- Text-versus-border-versus-background gradient painting strategy still belongs to `src/styling` and runtime geometry code.
- The `ink-gradient` wrapper confirms that gradient preset names and stop tables should stay reusable outside any single component wrapper. Tokens should be the shared source of truth so a future convenience `<Gradient>` wrapper, raw `style` fields, and component recipes all point at the same preset registry.
- Tokens should stay agnostic about React tree segmentation rules such as "treat sibling `<Text>` nodes separately" or "continue across one multiline string". Those are styling/runtime application concerns, not token meaning.

## Non-Color Token Domains

### Layout and Spacing

- Keep spacing scale typed and compact.
- Support:
  - positive steps;
  - negative steps where appropriate;
  - semantic spacing aliases for component recipes;
  - overlay gap and inset aliases for placement helpers.

### Layer and Placement Tokens

- Define small typed tokens for overlay-oriented geometry concerns:
  - viewport padding;
  - anchor gap;
  - modal inset;
  - notification corner offset.
- These should stay semantic and compact rather than exposing a giant CSS-like scale surface.
- Tokens only provide the shared semantic constants.
- Runtime still owns placement policy, collision rules, fallback order, and overlay resolution behavior.

### Border and Radius

- Terminal-appropriate border styles and corner behavior.
- Radius tokens should degrade gracefully in terminal environments.

### Typography

- Terminal typography should model:
  - emphasis;
  - dim;
  - underline;
  - inverse;
  - headings/labels/kbd-style roles.
- Typography emphasis tokens should compile to Chalk modifier chains rather than a custom escape-code formatter.
- `chalk-template` is useful for rich text authoring, but token tables should continue to store structured modifier and color descriptors rather than raw `{bold red ...}` strings.
- Token-defined text roles should be able to round-trip into Chalk-template-compatible style chains for docs, fixtures, and optional rich text helpers without making template syntax part of the token vocabulary itself.
- Plan modifier coverage around Chalk's actual modifier surface:
  - `bold`
  - `dim`
  - `italic`
  - `underline`
  - `overline`
  - `inverse`
  - `hidden`
  - `strikethrough`
  - `visible`
- Document which modifiers are not widely supported by terminals so token semantics can specify fallback behavior instead of pretending every modifier is equally portable.
- Wrapping and truncation are styling/component semantics that consume text tokens; they are not canonical token vocabulary themselves.

### Motion Tokens

- Define animation preset names, durations, easing aliases, and component-state animation roles.

## TypeScript Strategy

- Export narrow unions such as:
  - `AccentColor`
  - `GrayColor`
  - `ThemeRole`
  - `IntentTone`
  - `SpacingToken`
  - `PlacementOffsetToken`
  - `RadiusToken`
  - `BorderStyleToken`
- Use `satisfies`-validated token descriptor tables.

## Error Handling

- Token loaders, alias resolution, and token generation/validation work should use `neverthrow` results instead of throwing generic strings.
- `src/tokens/types.ts` should own:
  - `TokenErrorCode`
  - `TokenError`
  - `TokenResult<T>`
- `src/tokens/errors.ts` should own token-specific factories and unknown-to-token-error wrappers built on the shared `AppError` base.
- Hot token lookup in render paths should operate on already-validated data, not build new errors on every read or return `TokenResult<T>` on the hot path.
- Any future Chalk-template parsing errors belong to `src/styling`, not to token resolution. Tokens should only fail on invalid token descriptors, aliases, or theme contracts.
- Invalid gradient stop tables, out-of-range stop positions, unknown preset aliases, and unsupported interpolation metadata belong to token validation failures.

## Performance Strategy

- Tokens should be static readonly data.
- Avoid runtime token derivation in render paths.
- Generate lookup tables once at module load or build time.
- Keep tokens tree-shakeable by domain.
- The package should plan one canonical semantic theme first, with optional runtime alias overrides later instead of multiple first-class shipped themes from day one.
- Precompute Chalk-facing descriptor metadata once so render paths resolve semantic roles to already-normalized color models instead of branching over color-shape conversions repeatedly.
- Treat Chalk integration as a shared theme/runtime seam, not as a reason to collapse `src/tokens` and `src/styling` into one directory. Tokens still own vocabulary; styling still owns authoring and compile policy.
- Pre-register gradient preset descriptors once so render paths resolve aliases to static stop tables rather than rebuilding `gradient-string` inputs ad hoc.

## Migration Workstreams

### 1. Replace Flat Lists with Descriptor Tables

- Move from raw arrays to domain descriptors.

### 2. Add Semantic Aliases

- Add role-level aliases alongside raw names and steps.
- Add semantic aliases that explicitly bridge theme roles to Chalk-capable models and modifier chains instead of only to flat ANSI names.
- Add semantic gradient aliases for cases like:
  - brand hero text;
  - status banners;
  - focus accents;
  - decorative borders.

### 3. Add Component-Level Token Mapping

- Define recipe-facing scales for:
  - size;
  - tone;
  - intent;
  - state.
- Introduce color descriptor fixtures that prove Chalk named colors, bright colors, `ansi256`, `hex`, and `rgb` all normalize through the same token contract.
- Add typography-role fixtures that prove one token role can be emitted as:
  - structured modifier descriptors for the styling compiler;
  - Chalk chain aliases for helper builders;
  - Chalk-template-compatible style sequences for documentation and rich-text helpers.
- Add gradient descriptor fixtures that prove:
  - stop arrays normalize deterministically;
  - built-in preset aliases map to canonical token descriptors;
  - HSV interpolation metadata survives token remapping;
  - gradient roles can be shared across text, border, and background consumers without duplicating stop data.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc on token registries, semantic aliases, and theme-facing contracts as they land.
- Document exported token unions, theme objects, and any descriptor tables that carry semantic meaning.
- Keep names aligned with the owning symbols, such as `SpacingToken`, `ThemeRole`, and `InkwindTheme`.
- Prefer dynamic type references to real exported types instead of restating token shapes manually.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/tokens/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/tokens/**`.
- Planned suites:
  - `roles.test.ts` with `createColorRoleCases`, `createToneAliasCases`, and `createContrastRoleCases`
  - `scales.test.ts` with `createSpacingScaleCases`, `createBorderScaleCases`, and `createTypographyScaleCases`
  - `themes.test.ts` with `createThemeRemapCases`, `createThemeOverrideCases`, and `createMissingTokenCases`
  - `errors.test.ts` with `createTokenErrorCases` and `createTokenResultCases`
- Add Chalk-oriented fixtures for:
  - truecolor-to-ansi downgrade expectations by level;
  - bright-color alias coverage;
  - modifier-token portability annotations;
  - stdout versus stderr renderer selection.
- Add gradient fixtures for:
  - preset alias coverage for all built-in `gradient-string` families;
  - custom stop-position validation;
  - `rgb` versus `hsv` interpolation metadata;
  - token-level normalization of gradient descriptor input.
- These suites should stay mock-free because token logic should be plain deterministic data transformation.
- Token union exhaustiveness and generated declaration accuracy belong to `bun run check`, not to runtime unit tests.

## Acceptance Criteria

- `src/tokens` becomes the single source of truth for visual meaning.
- Token failures are typed, module-local, and carried through `Result` contracts instead of ad hoc thrown values.
- Token exports are strong enough to power:
  - typed style fields;
  - typed solid and gradient color values;
  - rich text helper aliases;
  - recipes and variants;
  - compiler output;
  - editor tooling.
- The old `src/data` drift disappears.
