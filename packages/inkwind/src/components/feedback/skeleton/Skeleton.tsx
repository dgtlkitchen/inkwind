import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderFeedbackBlock, resolveFeedbackPalette } from "../shared.tsx"
import type { SkeletonProps } from "./types.ts"

const MIN_LINES = 1
const MIN_WIDTH = 4
const WIDTH_STEP = 2

export function Skeleton({ lines = 3, style, tone = "neutral", width = 20 }: SkeletonProps) {
	const palette = resolveFeedbackPalette(tone)
	const safeLines = Math.max(lines, MIN_LINES)
	const safeWidth = Math.max(width, MIN_WIDTH)

	return renderFeedbackBlock({
		children: (
			<Stack
				style={{
					gap: "1"
				}}>
				{Array.from(
					{
						length: safeLines
					},
					(_, index) => (
						<Text
							key={`${safeLines}:${index}`}
							style={{
								color: palette.text,
								dim: true
							}}>
							{"▒".repeat(Math.max(safeWidth - index * WIDTH_STEP, MIN_WIDTH))}
						</Text>
					)
				)}
			</Stack>
		),
		style,
		tone
	})
}
