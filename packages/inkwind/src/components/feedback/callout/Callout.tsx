import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { renderFeedbackBlock, resolveFeedbackPalette } from "../shared.tsx"
import type { CalloutProps } from "./types.ts"

export function Callout({ children, label, style, title, tone = "info" }: CalloutProps) {
	const palette = resolveFeedbackPalette(tone)

	return renderFeedbackBlock({
		children: (
			<Stack
				style={{
					gap: "1"
				}}>
				{label ? (
					<Text
						style={{
							bold: true,
							color: palette.text
						}}>
						{label}
					</Text>
				) : null}
				{renderOptionalContent(children, {
					color: palette.text
				})}
			</Stack>
		),
		style,
		title,
		tone
	})
}
