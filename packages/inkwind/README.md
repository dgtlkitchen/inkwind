# inkwind

`inkwind` is a package-first terminal UI library for [Ink](https://github.com/vadimdemedes/ink).

## Public Surface

- Primitives: `Box`, `Flex`, `Stack`, `Center`, `Text`, `Spacer`, `Separator`
- Animation: `AnimationProvider`, `animationPresets`, `createAnimationValue`, `useAnimationValue`, `useAnimatedStyle`, and the Motion hook/value re-exports from `inkwind/animation`
- Runtime: `InkwindProvider`, `createRuntime`, `useInkwindRuntime`, `useFocusState`, `useOverlayState`, `useRuntimeSelector`
- Styling: `createRecipe`, `defineRecipe`, `normalizeStyle`, typed `BaseStyle` and related style/token types
- Components: `Button`, `Badge`, `Alert`, `Input`, `Checkbox`, `Switch`, `Tabs`, `Command`, `Dialog`, `Popover`, `Tooltip`, `Table`
- Compiler and descriptors: `compileStyle`, `compileRecipe`, `compileToInkProps`, `definePrimitive`, `defineComponent`

## Build

- JavaScript output is built by [scripts/build.ts](./scripts/build.ts) via `Bun.build()` into `dist/esm/**`.
- Declaration files are emitted with `tsc` into `dist/types/**`.
- The package owns its build scripts locally through `packages/inkwind/package.json`.
- Package-local lint commands (`bun run lint`, `bun run lint:fix`) use [biome.json](./biome.json), which extends the repo root config via Biome's monorepo `extends: "//"` pattern.

## Package Notes

- `react` and `ink` remain peer dependencies.
- `motion` is installed as a runtime dependency and powers the animation subsystem.
- The package is fully typed and token-driven.
- Tailwind, utility-class authoring, and intellisense CSS entrypoints are no longer part of the package surface.

## Example

```tsx
import { Box, Button, InkwindProvider, Stack, Text } from "inkwind"

export function App() {
	return (
		<InkwindProvider>
			<Stack
				style={{
					gap: "1"
				}}>
				<Box
					style={{
						border: {
							color: "border",
							style: "single"
						},
						paddingX: "1"
					}}>
					<Text>Typed terminal UI</Text>
				</Box>
				<Button selected>Run</Button>
			</Stack>
		</InkwindProvider>
	)
}
```

## Animation

`inkwind` uses Motion values and hooks, but translates them through terminal-safe typed style fields instead of the DOM renderer layer. Import the Motion surface from `inkwind/animation` so consumers don't need a separate Motion install.

For animation-heavy apps, treat Ink's `concurrent: true` and `incrementalRendering: true` render options as required. Start at `maxFps: 30`; use `60` for smoother motion when the terminal and workload can sustain it.

```tsx
import { render } from "ink"
import { Box, InkwindProvider, Text } from "inkwind"
import {
	animationPresets,
	useSpring,
	useTime,
	useTransform
} from "inkwind/animation"

function AnimatedBox() {
	const time = useTime()
	const paddingX = useSpring(
		useTransform(time, (latest) => 1 + ((Math.sin(latest / 240) + 1) * 2)),
		animationPresets.normal
	)

	return (
		<Box
			animatedStyle={{
				paddingX
			}}
			style={{
				background: "surfaceRaised",
				border: {
					color: "accent",
					style: "single"
				}
			}}>
			<Text>Motion-powered terminal animation</Text>
		</Box>
	)
}

render(
	<InkwindProvider
		animation={{
			maxFps: 60
		}}>
		<AnimatedBox />
	</InkwindProvider>,
	{
		alternateScreen: true,
		concurrent: true,
		incrementalRendering: true,
		kittyKeyboard: {
			flags: [
				"disambiguateEscapeCodes",
				"reportEventTypes"
			],
			mode: "enabled"
		},
		maxFps: 60
	}
)
```

Concurrent rendering changes update timing. Tests that observe animation progress may need `act()` to await work, and a given `stdout` should be unmounted before switching rendering mode or creating a fresh concurrent instance.
