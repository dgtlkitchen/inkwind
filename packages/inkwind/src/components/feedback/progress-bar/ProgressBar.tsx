import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderFeedbackBlock, resolveFeedbackPalette } from "../shared.tsx"
import type { ProgressBarProps } from "./types.ts"

const PERCENT_SCALE = 100

function clampProgress(value: number, max: number) {
	if (!(Number.isFinite(value) && Number.isFinite(max)) || max <= 0) {
		return 0
	}

	return Math.min(Math.max(value, 0), max)
}

function buildBar(value: number, max: number, width: number) {
	const clamped = clampProgress(value, max)
	const filled = Math.round((clamped / max) * width)
	return `${"█".repeat(filled)}${"░".repeat(Math.max(width - filled, 0))}`
}

export function ProgressBar({
	label,
	max = 100,
	showValue = true,
	style,
	tone = "accent",
	value,
	width = 24
}: ProgressBarProps) {
	const palette = resolveFeedbackPalette(tone)
	const clamped = clampProgress(value, max)
	const percentage = max <= 0 ? 0 : Math.round((clamped / max) * PERCENT_SCALE)

	return renderFeedbackBlock({
		children: (
			<Stack
				style={{
					gap: "1"
				}}>
				{label ? (
					<Text
						style={{
							color: palette.text
						}}>
						{label}
					</Text>
				) : null}
				<Text
					style={{
						color: palette.text
					}}>
					[{buildBar(clamped, max, width)}]{showValue ? ` ${percentage}%` : ""}
				</Text>
			</Stack>
		),
		style,
		tone
	})
}
