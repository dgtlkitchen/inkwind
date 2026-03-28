# Package Guidelines

This package inherits the repo-wide rules from [`../../AGENTS.md`](../../AGENTS.md) and adds package-local workflow guidance.

## Workflow

1. Run package-scoped linting from this workspace with `bun lint` or `bun lint:fix`.
2. Build this workspace with `bun build:js`.
3. Keep declaration output on `tsc` through `bun run build:types`.

## Verification

- `bun check`
- `bun lint:fix`
- `bun build:js`

Use repo-root verification as well when cross-package or workspace-wide files change.
