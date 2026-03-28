# inkwind

`inkwind` is being reshaped into a package-first terminal UI library for [Ink](https://github.com/vadimdemedes/ink), with the publishable package under `packages/inkwind` and a private showcase workspace under `examples`.

## Workspace Layout

```text
.
  packages/
    inkwind/   publishable library workspace
  examples/    private showcase workspace
  PLAN/        rewrite architecture and directory plans
```

## Current Implementation

- The publishable package lives in [packages/inkwind/package.json](./packages/inkwind/package.json).
- The library source now lives in [packages/inkwind/src](./packages/inkwind/src).
- Library tests now live in [packages/inkwind/tests](./packages/inkwind/tests).
- Node-compatible build output is emitted to `packages/inkwind/dist/esm/**`.
- The showcase app lives in [examples](./examples) and consumes `inkwind` through the Bun workspace graph.
- The editor workspace lives in [.vscode/inkwind.code-workspace](./.vscode/inkwind.code-workspace) and exposes `repo`, `examples`, and `inkwind` as separate roots while hiding duplicate `packages/` and `examples/` folders from the `repo` root.

## Bun Workspace Notes

- The repo uses Bun workspaces with the conventional `packages/*` layout.
- Shared `react`, `ink`, `motion`, and `neverthrow` versions are centralized in the root `catalog`.
- The publishable package uses a named `catalog:peers` range catalog for peer dependencies, while workspace installs stay pinned to the exact default catalog versions.
- Internal package consumption stays on `workspace:*`.
- `bun link` was not introduced for this repo layout because Bun documents it as the cross-project local-linking tool, while in-repo package wiring is already handled by workspaces.

## Concurrent Ink Requirement

- `inkwind` now requires Ink concurrent rendering to be enabled.
- This is part of the runtime contract for the published package, not an optional optimization.
- Concurrent Ink support lets `inkwind` rely on:
  - Suspense boundaries for async data and deferred UI composition
  - `useTransition` for low-priority selection, filtering, and overlay updates
  - `useDeferredValue` for recipe, input, and command/filter rendering without blocking urgent work
  - interruptible rendering so higher-priority terminal updates can preempt non-urgent recomputation

### Why It Matters

- The component layer now uses concurrent React patterns directly during rendering and interaction handling.
- Inputs use Ink's `useCursor()` commit-phase cursor propagation so cursor coordinates do not leak from abandoned renders and do not lag by a frame.
- This removes common terminal cursor flicker in modern terminals while keeping text input responsive.
- Overlay placement, collection updates, filtering, and selection flows can stay responsive under heavier rerender pressure.

## Commands

- `bun install`
- `bun run check`
- `bun run lint:fix`
- `bun run test:unit`
- `bun run build`
- `bun run showcase`
- `bun run showcase:watch`

Package-local library commands also exist in `packages/inkwind`:

- `cd packages/inkwind`
- `bun run lint`
- `bun run lint:fix`
- `bun run build`

## Publishing

- The workspace root is private. Publish from `packages/inkwind`, not from the repo root.
- Build and verify first:
  - `bun run build`
  - `cd packages/inkwind`
  - `bun pm pack --dry-run`
- Publish with Bun's package manager entrypoint from the package workspace:
  - `cd packages/inkwind`
  - `bun pm publish`
- `bun pm pack` / `bun pm publish` resolve workspace `catalog:` references to plain semver in the published `package.json`.

## Rewrite Direction

- The future architecture is fully typed and token-driven:
  - typed theme tokens
  - typed primitive props
  - typed component recipes and variants
  - generated metadata/tooling derived from the same descriptors
- Tailwind and utility-class authoring are removed from the workspace implementation in favor of typed style fields, typed tokens, and recipe metadata.
- `PLAN/12_docgen.md` is treated as generated documentation and metadata work, not as a separate product pillar.
- `examples/` remains the proving ground for package ergonomics, component composition, and rerender behavior.

## Plan Map

- [00_architecture.md](./PLAN/00_architecture.md)
- [01_foundation.md](./PLAN/01_foundation.md)
- [02_errors.md](./PLAN/02_errors.md)
- [03_tokens.md](./PLAN/03_tokens.md)
- [04_styling.md](./PLAN/04_styling.md)
- [05_compiler.md](./PLAN/05_compiler.md)
- [06_runtime.md](./PLAN/06_runtime.md)
- [07_animation.md](./PLAN/07_animation.md)
- [08_primitives.md](./PLAN/08_primitives.md)
- [09_components.md](./PLAN/09_components.md)
- [10_adapters.md](./PLAN/10_adapters.md)
- [11_examples.md](./PLAN/11_examples.md)
- [12_docgen.md](./PLAN/12_docgen.md)

## Guides

- [testing_guide.md](./PLAN/testing_guide.md)
