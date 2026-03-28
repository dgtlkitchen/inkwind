# JSDoc Guide

## Goal

- Keep documentation attached to the source that owns the contract.
- Write JSDoc when the code lands, not in a delayed cleanup pass.
- Prefer type-linked JSDoc over duplicated prose-only shape descriptions.

## What Must Be Documented

- Exported public APIs:
  - components;
  - primitives;
  - provider/runtime hooks;
  - compiler entrypoints;
  - animation helpers;
  - exported errors and result aliases where they are part of internal architecture.
- Descriptor tables and registries that define package behavior:
  - tokens;
  - style field registries;
  - recipe descriptors;
  - variant maps;
  - compile diagnostics;
  - theme objects.
- Non-obvious internal boundaries when a future implementation agent would otherwise have to re-derive intent from code:
  - precedence rules;
  - measurement/placement seams;
  - keyboard interaction state machines;
  - terminal quantization behavior;
  - cache ownership and invalidation rules.

## Naming Guidance

- JSDoc subjects should use the real exported symbol or local contract name.
- Good:
  - `BoxProps`
  - `InkwindTheme`
  - `compileStyle`
  - `PlacementRequest`
  - `AnimationPreset`
- Avoid vague labels such as:
  - `options`
  - `config object`
  - `helper result`
  - `internal state`

## Type Reference Guidance

- Prefer dynamic type references to real exported types instead of restating shapes manually.
- Use import-based type references when the symbol lives elsewhere, for example:

```ts
/**
 * @param {import("./types").BoxProps} props
 */
```

- Use property access when documenting one field from a larger type, for example:

```ts
/**
 * @param {import("./types").InkwindTheme["colors"]} colors
 */
```

- If the implementation already has a TypeScript type, do not duplicate the entire structure again in prose.

## Comment Shape

- Keep the first sentence short and contract-focused.
- After the summary, prefer flat bullets or short tag blocks over long paragraphs.
- Document:
  - what the symbol owns;
  - what inputs mean;
  - any important precedence or lifecycle rule;
  - failure or diagnostic behavior when relevant.

## Directory-Level Expectations

- `foundation`: document branded types, invariants, and normalization helpers.
- `errors`: document payload contracts, result aliases, and coercion wrappers.
- `tokens`: document token registries, semantic roles, and theme objects.
- `styling`: document `style` fields, recipe contracts, normalization behavior, and the styling compiler entrypoints.
- `runtime`: document provider contracts, theme loading, stores, geometry, and placement behavior.
- `animation`: document values, presets, and terminal render translation helpers.
- `primitives`: document public props and semantic shorthand precedence.
- `components`: document public props, compound parts, and keyboard interaction behavior.
- `examples`: document only showcase-local helpers; library API docs stay in library source.

## Anti-Patterns

- Do not create a separate documentation-only module for contracts that already live in source.
- Do not copy large type shapes into comments when `import()` references can stay accurate automatically.
- Do not leave placeholder JSDoc like "TODO describe this later".
- Do not write browser-oriented terminology into terminal-first APIs when the actual contract is keyboard-first or Ink-specific.
