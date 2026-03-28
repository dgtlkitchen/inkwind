import { useEffect, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { Button } from "../button/Button.tsx"
import { runToggleChange } from "./errors.ts"
import type { ToggleProps } from "./types.ts"

function reportToggleError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function commitToggleChange({
	nextPressed,
	onToggle,
	pressed,
	setInternalPressed,
	startTransition
}: {
	readonly nextPressed: boolean
	readonly onToggle: ToggleProps["onToggle"]
	readonly pressed: ToggleProps["pressed"]
	readonly setInternalPressed: (pressed: boolean) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	runToggleChange(onToggle, nextPressed).match(
		() => {
			if (pressed === undefined) {
				startTransition(() => {
					setInternalPressed(nextPressed)
				})
			}
		},
		(error) => {
			reportToggleError(error)
		}
	)
}

export function Toggle({
	active = true,
	children,
	defaultPressed,
	disabled,
	onToggle,
	pressed,
	style,
	tone = "accent"
}: ToggleProps) {
	const [internalPressed, setInternalPressed] = useState(defaultPressed ?? false)
	const [, startTransition] = useTransition()
	const currentPressed = pressed ?? internalPressed

	useEffect(() => {
		if (pressed !== undefined) {
			setInternalPressed(pressed)
		}
	}, [
		pressed
	])

	return (
		<Button
			disabled={disabled || !active}
			onPress={() => {
				const nextPressed = !currentPressed
				commitToggleChange({
					nextPressed,
					onToggle,
					pressed,
					setInternalPressed,
					startTransition
				})
			}}
			selected={currentPressed || undefined}
			style={style}
			tone={tone}
			variant={currentPressed ? "solid" : "outline"}>
			{children}
		</Button>
	)
}

export { commitToggleChange }
