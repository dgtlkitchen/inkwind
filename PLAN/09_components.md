# Components Directory Rewrite Plan

## Target Directory

- `src/components`

## Rewrite Goal

Turn `inkwind` into a real installable terminal component library with shadcn-like breadth, but adapted for Ink and built on typed primitives, typed recipes, shared runtime services, and low-rerender composition patterns.

## Proposed Internal Structure

```text
src/components/
  actions/
    button/
    button-group/
    toggle/
  data/
    table/
    stat/
  feedback/
    alert/
    badge/
    progress-bar/
    status-message/
  forms/
    checkbox/
    field/
    input/
    input-group/
    select/
  navigation/
    accordion/
    command/
    tabs/
  overlays/
    dialog/
    popover/
    tooltip/
  shell/
    card/
    panel/
    section/
  shared/
  index.ts
```

## Responsibilities

- Own installable higher-level public components.
- Build on:
  - `src/primitives` for layout and text;
  - `src/styling` for variants and typed style fields;
  - `src/runtime` for focus, collections, geometry, overlay control, placement, and subscriptions;
  - `src/animation` for optional animation.

## Why the Current State Is Outdated

- The current `src/components` directory is effectively a primitive bucket, not a modern component library.
- There is no real separation between:
  - base stylable elements;
  - composed widgets;
  - shared interactive infrastructure.
- The current shape does not feel close enough to package-first shadcn expectations.

## Component Strategy

### 1. Package-First Import Model

- The component roadmap assumes package installation, not copy-pasting.
- Public imports should look like:
  - `import { Box, Flex, Text } from "inkwind"`
  - `import { Button, Tabs, Dialog, Command } from "inkwind"`
- The `examples` workspace should only consume the package surface or workspace alias.

### 2. Typed Recipes, Not Ad Hoc Style Bags

- Every higher-level component should be composed from primitives and shared services.
- Component visuals should come from typed recipes:
  - `variant`
  - `size`
  - `tone`
  - `intent`
  - `state`
- Recipes must compile from one descriptor registry so runtime behavior, docs, and tooling stay in sync.

### 3. Headless Logic, Styled Defaults

- Components should expose strong defaults while keeping logic separable.
- Shared interaction behaviors should be reusable across families:
  - roving focus;
  - collection registration;
  - active item tracking;
  - overlay open and close control;
  - filtering and selection state.
- All interactive components should assume keyboard-first terminal use:
  - no mouse hover model;
  - no click semantics;
  - selected items render the visual state a browser UI might call `hover`;
  - activation flows through shared `onPress` / `onSelect` / `onToggle` style handlers.

### 4. Adopt the Strong `ink-ui` Behavior Patterns

- Adopt `ink-ui` for terminal-native behavior patterns only:
  - compact input APIs;
  - keyboard-first state machines;
  - roving focus and ordered collection behavior;
  - feedback patterns that read cleanly in terminal output.
- Do not treat `ink-ui` as a styling, packaging, or folder-layout template for `inkwind`.
- `Input` must be a real CLI typing component, but its default public shape should stay close to shadcn's small base-field philosophy instead of multiplying specialized input variants.
- The base input roadmap should explicitly support:
  - placeholder text;
  - default values;
  - `onChange`;
  - `onSubmit`;
  - suggestions/autocomplete;
  - disabled input routing for multi-input flows.
- Compared with shadcn `Input`, the default API should stay intentionally small:
  - `value` / `defaultValue`;
  - `placeholder`;
  - `disabled`;
  - `invalid`;
  - `onChange`;
  - `onSubmit`;
  - terminal-specific suggestions/autocomplete as the one notable terminal extension.
- Richer form behavior should come from composition around `Input`, not from a growing list of special-purpose input exports:
  - `Field`, `FieldGroup`, `FieldLabel`, `FieldDescription`, and `FieldError` should own labels, descriptions, errors, and grouped layout;
  - `InputGroup` should own inline prefixes, suffixes, and icon/text adornments;
  - `ButtonGroup`, nearby `Badge`, and plain buttons should handle confirmation and action flows.
- `PasswordInput` is the only specialized wrapper worth keeping because masked terminal entry is a repeated UX need while still reusing the same base input state machine.
- Do not plan separate `EmailInput` or `ConfirmInput` components:
  - email validation belongs to form logic and field-level validation;
  - yes/no confirmation belongs to buttons and focus navigation, not a bespoke text-input variant.
- Feedback should explicitly prioritize the patterns that `ink-ui` handles well:
  - `Badge` for compact nearby status;
  - `StatusMessage` for longer inline status explanation;
  - `Alert` for block-level attention with optional title;
  - `ProgressBar` for typed determinate progress.
- Feedback variants should standardize on semantic states such as:
  - `info`
  - `success`
  - `error`
  - `warning`

### 5. Anchored Overlay Components Are First-Class

- `Popover` and `Tooltip` should be planned as anchored components from the first overlay-capable pass.
- They should declare placement intent such as:
  - preferred side;
  - alignment;
  - gap;
  - offset;
  - fallback behavior.
- Runtime geometry and placement services should resolve the final coordinates instead of leaving overlay placement up to each component.
- `Dialog` should support centered modal placement immediately and should be able to reuse the same overlay root and placement infrastructure for side panels or bounded contextual panels.
- Absolute floating alerts or notification-style surfaces should reuse the same overlay root and placement engine rather than inventing a parallel feedback-positioning system later.

## Folder-Level Conventions

- Each component folder should own its implementation, local helpers, and tests-facing contracts.
- Family-local `types.ts` files should own public and internal contract types for that family.
- Shared behavior-only helpers belong in `src/components/shared`, not shared schema buckets.
- Exports should stay shallow and predictable.
- Tests should mirror the source-family layout:
  - `src/components/forms/input/*` -> `tests/unit/components/forms/input.test.ts`
  - `src/components/overlays/dialog/*` -> `tests/unit/components/overlays/dialog.test.ts`

## Component Family Roadmap

- The first installable release is intentionally broad and should target the listed family catalog rather than a narrow starter subset.

### `actions`

- `Button`
- `ButtonGroup`
- `IconButton`
- `Toggle`
- `SplitButton`

### `feedback`

- `Badge`
- `Alert`
- `StatusMessage`
- `Callout`
- `ProgressBar`
- `Skeleton`
- `Spinner`

### `forms`

- `Field`
- `FieldGroup`
- `FieldLabel`
- `FieldDescription`
- `FieldError`
- `Input`
- `InputGroup`
- `PasswordInput`
- `TextArea`
- `Checkbox`
- `RadioGroup`
- `Switch`
- `Select`
- `Combobox`

### `navigation`

- `Tabs`
- `Accordion`
- `Menubar`
- `DropdownMenu`
- `Command`
- `Sidebar`

### `overlays`

- `Dialog`
- `AlertDialog`
- `Popover`
- `Tooltip`
- `Drawer`

### `data`

- `Table`
- `DataList`
- `DescriptionList`
- `Stat`
- `Tree`

### `shell`

- `Card`
- `Panel`
- `Header`
- `Footer`
- `Section`
- `Page`

## Terminal Interaction Rules

### 1. Buttons and Action Controls

- `Button` and `IconButton` should expose terminal-native activation semantics:
  - `onPress` as the primary action callback;
  - `disabled` for unavailable actions;
  - selected state rendered with the same recipe treatment that would be called `hover` in a browser UI.
- Standalone buttons can still be focusable, but grouped buttons should usually opt into ordered collection behavior.
- `ButtonGroup` should be the default answer for confirm/cancel, segmented actions, and short decision rows:
  - arrow keys move selection;
  - `Enter` triggers the selected button's `onPress`;
  - optional `Space` support can mirror `Enter` when the group semantics benefit from it.

### 2. Inputs and Form Controls

- `Input` owns text entry and submission, not general confirmation UX.
- `Field` family parts should present labels, descriptions, and validation messages in terminal-native text blocks instead of browser accessibility attributes.
- Selection-based controls such as `RadioGroup`, `Select`, `Combobox`, and `Checkbox` should share the same runtime keyboard contract instead of inventing per-component key maps.

### 3. Menus, Tabs, and Lists

- Navigation-heavy components should reuse ordered collection behavior:
  - arrow keys move active selection;
  - `Enter` confirms when activation is distinct from movement;
  - `Escape` dismisses overlays and transient menus.
- Any "hovered" visual token should mean "currently selected by keyboard focus" in the terminal context.

### 4. Overlays and Contextual UI

- `Dialog`, `Popover`, and `Tooltip` must not assume pointer entry or pointer leave.
- `Tooltip` should open from keyboard focus or explicit command hints, not simulated mouse hover.
- `Popover` and `Dialog` should open from typed triggers and close through shared dismissal keys such as `Escape`.
- `Popover` and `Tooltip` should be anchored through runtime-owned geometry and placement from the start:
  - preferred side and alignment;
  - viewport clamping;
  - fallback side switching;
  - anchor gap and offset tokens.
- Overlay-backed alerts or notifications should be able to render in absolute positions like viewport corners without bypassing the shared overlay system.

## Performance and Rerender Strategy

### 1. Compound Components Must Not Broadcast Whole State

- Parent providers for widgets such as `Tabs` or `RadioGroup` should expose stable stores, not mutable snapshots.
- Child parts should subscribe only to the fields they need.

### 2. Item-Level Subscription Boundaries

- Large collections should rerender per item, not per widget.

### 3. Overlay Isolation

- Dialogs, popovers, menus, and tooltips should isolate their state so unrelated screen content stays untouched.
- Geometry and placement recomputation should stay scoped to overlay participants instead of forcing whole-screen rerenders.

### 4. Variant Resolution Reuse

- Recipe resolution should be cached by normalized variant signature.

### 5. Optional Motion Only at the Edge

- Motion should decorate focused or visible subparts, not force animation state through whole component trees.

## Modern TypeScript Plan

- Each family owns a local `types.ts`.
- Public props stay concise and explicit:
  - `type ButtonProps`
  - `type TabsProps`
  - `type DialogProps`
- Variant unions are generated from component descriptors.
- Public contracts should read like a package API, not leaked hook internals.

## Error Handling

- Each component family should own local `types.ts`.
- Stateful families such as `forms`, `navigation`, `overlays`, `data`, and any stateful `shell` slices should also own local `errors.ts`.
- Non-stateful families should use a generic `src/components/errors.ts` surface unless they later gain meaningful family-specific failure modes.
- Component-level errors should extend `AppError` with narrow family-specific contracts such as:
  - `ButtonError`
  - `InputError`
  - `DialogError`
  - `CommandError`
  - `TableError`
- Imperative and stateful logic like filtering, selection, overlay setup, async loading, and focus registration should use `Result` / `ResultAsync` boundaries.
- Render functions themselves should stay thin and consume already-handled state where possible.

## Proposed Key Exports

- `Button`
- `Badge`
- `Alert`
- `Field`
- `Input`
- `InputGroup`
- `PasswordInput`
- `StatusMessage`
- `ProgressBar`
- `ButtonGroup`
- `Checkbox`
- `RadioGroup`
- `Switch`
- `Select`
- `Combobox`
- `Tabs`
- `Accordion`
- `Dialog`
- `Popover`
- `Tooltip`
- `Command`
- `Table`
- `Card`
- `Sidebar`

## Migration Workstreams

### 1. Move Base Elements into `primitives`

- Cleanly separate true primitives from composed widgets before adding new families.
- Remove legacy public exports such as `compileClass` and `useInkwind` as part of that package-surface cleanup.

### 2. Build Shared Runtime Infrastructure

- Collections, focus, geometry, placement, overlays, and animation hooks need to exist before the wider component surface is reliable.

### 3. Ship Components by Family

- Suggested order:
  - feedback and forms;
  - actions and overlay foundations;
  - navigation and anchored overlays;
  - data and shell.

### 4. Generate Variant Tooling

- Generate variant typing and docs from component descriptors.

## JSDoc

- Follow [jsdoc_guide.md](./jsdoc_guide.md) and add JSDoc to public component props, compound-part contracts, family-level state machines, and shared behavior helpers.
- Document exported component APIs, family descriptors, and any non-obvious keyboard or overlay behavior where implementation code owns it.
- Keep names aligned with the owning symbols, such as `ButtonProps`, `DialogProps`, and `CommandItem`.
- Prefer dynamic type references to real exported types instead of manually restating component contract shapes.

## Unit Testing

- Follow [testing_guide.md](./testing_guide.md) and keep runnable suites under `packages/inkwind/tests/unit/components/**`.
- Keep case builders under `packages/inkwind/tests/setup/fixtures/components/**`, split by family when needed.
- Planned suites:
  - `feedback/badge.test.ts` with `createBadgeColorCases` and `createBadgeContentCases`
  - `feedback/alert.test.ts` with `createAlertVariantCases` and `createAlertTitleCases`
  - `feedback/status-message.test.ts` with `createStatusMessageVariantCases` and `createStatusMessageContentCases`
  - `feedback/progress-bar.test.ts` with `createProgressValueCases` and `createProgressClampCases`
  - `forms/field.test.ts` with `createFieldDescriptionCases`, `createFieldErrorCases`, and `createFieldOrientationCases`
  - `forms/input.test.ts` with `createInputDefaultValueCases`, `createInputChangeCases`, `createInputSubmitCases`, `createInputSuggestionCases`, `createInputDisabledCases`, and `createInputInvalidCases`
  - `forms/input-group.test.ts` with `createInputPrefixCases`, `createInputSuffixCases`, and `createInputAdornmentLayoutCases`
  - `forms/password-input.test.ts` with `createPasswordMaskCases`
  - `actions/button.test.ts` with `createButtonVariantCases`, `createButtonSelectedHoverCases`, and `createButtonPressCases`
  - `actions/button-group.test.ts` with `createButtonGroupNavigationCases`, `createButtonGroupConfirmCases`, and `createButtonGroupEnterPressCases`
  - `forms/checkbox.test.ts` with `createCheckboxToggleCases` and `createCheckboxStateCases`
  - `overlays/dialog.test.ts` with `createDialogOpenStateCases`, `createDialogDismissCases`, `createDialogFocusRestoreCases`, and `createDialogCenteredPlacementCases`
  - `overlays/popover.test.ts` with `createPopoverAnchorPlacementCases`, `createPopoverFallbackPlacementCases`, and `createPopoverViewportClampCases`
  - `overlays/tooltip.test.ts` with `createTooltipAnchorPlacementCases`, `createTooltipFocusOpenCases`, and `createTooltipCollisionCases`
  - `navigation/command.test.ts` with `createCommandFilterCases` and `createCommandNavigationCases`
  - `data/table.test.ts` with `createTableRowSelectionCases` and `createTableColumnLayoutCases`
  - `shared/roving-focus.test.ts` with `createRovingFocusCases` and `createSubscriptionIsolationCases`
  - `shared/overlay.test.ts` with `createOverlayDismissalCases`, `createOverlayRestoreCases`, `createOverlayLayeringCases`, and `createOverlayAnchorRegistryCases`
- Prefer direct state-machine and helper tests. If runtime collaboration must be asserted, use `spyOn(...)` with explicit nested call assertions instead of global `mock.module(...)` setup.
- Whole-screen composition and realistic interaction smoke belong to the showcase workspace, not to `packages/inkwind/tests/unit/**`.

## Acceptance Criteria

- `src/components` becomes a real installable terminal component library rather than a primitive misc directory.
- Component folder structure, prop typing, and package imports feel close to shadcn, but adapted for Ink.
- Feedback primitives and real typing-focused input flows feel serious and package-worthy instead of being treated as demo-only helpers.
- Component families own typed, local neverthrow-compatible error contracts instead of sharing a vague global component error bucket.
- Shared interactive infrastructure prevents duplicate logic and keeps rerender pressure contained even in large terminal interfaces.
- Action and navigation components behave consistently without mouse support: keyboard selection drives hovered visuals and `Enter` drives activation.
- Anchored `Popover` and `Tooltip` placement, centered `Dialog` placement, and absolute overlay-backed alerts all rely on one shared geometry and placement system.
