import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { resolveFeedbackPalette } from "../../feedback/shared.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { StatProps } from "./types.ts"

export function Stat({ change, description, label, style, tone = "neutral", value }: StatProps) {
	const palette = resolveFeedbackPalette(tone)

	return (
		<Box
			style={{
				...style,
				background: "surfaceRaised",
				border: {
					color: palette.border,
					style: "single"
				},
				paddingX: "2",
				paddingY: "1"
			}}>
			<Stack
				style={{
					gap: "1"
				}}>
				{renderOptionalContent(label, {
					color: "textMuted"
				})}
				{renderOptionalContent(value, {
					bold: true,
					color: palette.text
				})}
				{change
					? renderOptionalContent(change, {
							color: palette.text
						})
					: null}
				{description
					? renderOptionalContent(description, {
							color: "textMuted"
						})
					: null}
			</Stack>
		</Box>
	)
}
