import type { ReactNode } from "react"
import { Box } from "../../primitives/box/Box.tsx"
import { Stack } from "../../primitives/stack/Stack.tsx"
import { Text } from "../../primitives/text/Text.tsx"
import type { BoxStyle } from "../../styling/types/index.ts"
import type { IntentTone, ThemeRole } from "../../tokens/types.ts"

type FeedbackTone = IntentTone | "accent" | "neutral"

type FeedbackPalette = {
	readonly background: ThemeRole
	readonly border: ThemeRole
	readonly text: ThemeRole
}

export function resolveFeedbackPalette(tone: FeedbackTone | undefined): FeedbackPalette {
	switch (tone) {
		case "accent":
			return {
				background: "accent",
				border: "accent",
				text: "accentContrast"
			}
		case "danger":
			return {
				background: "dangerContrast",
				border: "danger",
				text: "danger"
			}
		case "info":
			return {
				background: "infoContrast",
				border: "info",
				text: "info"
			}
		case "success":
			return {
				background: "successContrast",
				border: "success",
				text: "success"
			}
		case "warning":
			return {
				background: "warningContrast",
				border: "warning",
				text: "warning"
			}
		default:
			return {
				background: "surfaceRaised",
				border: "border",
				text: "text"
			}
	}
}

export function createFeedbackSurface(style: BoxStyle | undefined, tone: FeedbackTone | undefined) {
	const palette = resolveFeedbackPalette(tone)
	return {
		...style,
		background: palette.background,
		border: {
			color: palette.border,
			style: "single"
		},
		paddingX: "2",
		paddingY: "1"
	} satisfies BoxStyle
}

export function renderFeedbackBlock({
	children,
	description,
	style,
	title,
	tone
}: {
	readonly children?: ReactNode
	readonly description?: ReactNode
	readonly style?: BoxStyle
	readonly title?: ReactNode
	readonly tone?: FeedbackTone
}) {
	const palette = resolveFeedbackPalette(tone)

	return (
		<Box style={createFeedbackSurface(style, tone)}>
			<Stack
				style={{
					gap: "1"
				}}>
				{title ? (
					<Text
						style={{
							bold: true,
							color: palette.text
						}}>
						{title}
					</Text>
				) : null}
				{description ? (
					<Text
						style={{
							color: palette.text
						}}>
						{description}
					</Text>
				) : null}
				{children}
			</Stack>
		</Box>
	)
}

export type { FeedbackTone }
