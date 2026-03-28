# Styling Compiler Plan Redirect

The styling compiler is no longer a standalone top-level plan.

- The authoritative compiler guidance now lives in the [Styling Compiler](./04_styling.md#styling-compiler) section of [04_styling.md](./04_styling.md).
- Treat `src/styling/compiler` as a small pure styling submodule, not a separate architecture track.
- Runtime still owns theme loading and swapping, while the compiler stays focused on style-to-Ink resolution.
