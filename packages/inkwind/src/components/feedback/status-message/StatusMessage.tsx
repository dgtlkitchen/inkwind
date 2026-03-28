import { Text } from "../../../primitives/text/Text.tsx"
import { renderFeedbackBlock, resolveFeedbackPalette } from "../shared.tsx"
import type { StatusMessageProps } from "./types.ts"

export function StatusMessage({
	children,
	description,
	style,
	title,
	tone = "neutral"
}: StatusMessageProps) {
	const palette = resolveFeedbackPalette(tone)

	return renderFeedbackBlock({
		children:
			children !== undefined && children !== null ? (
				<Text
					style={{
						color: palette.text
					}}>
					{children}
				</Text>
			) : null,
		description,
		style,
		title,
		tone
	})
}
