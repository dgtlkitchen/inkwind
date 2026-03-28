import type { ReactNode } from "react"
import { Box } from "../../primitives/box/Box.tsx"
import { Flex } from "../../primitives/flex/Flex.tsx"
import { Stack } from "../../primitives/stack/Stack.tsx"
import { Text } from "../../primitives/text/Text.tsx"
import type { BaseStyle } from "../../styling/types/index.ts"
import type { ShellTone } from "./types.ts"

function resolveToneBorder(tone: ShellTone | undefined) {
	switch (tone) {
		case "accent":
			return "accent"
		case "danger":
			return "danger"
		case "info":
			return "info"
		case "success":
			return "success"
		case "warning":
			return "warning"
		default:
			return "border"
	}
}

export function createShellSurfaceStyle(style: BaseStyle | undefined, tone: ShellTone | undefined) {
	return {
		...style,
		background: "surfaceRaised",
		border: {
			color: resolveToneBorder(tone),
			style: "single"
		},
		paddingX: "2",
		paddingY: "1"
	} satisfies BaseStyle
}

export function renderShellHeading(
	title: ReactNode | undefined,
	description: ReactNode | undefined,
	tone: ShellTone | undefined
) {
	if (!(title || description)) {
		return null
	}

	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{title ? (
				<Text
					style={{
						bold: true,
						color: tone === "accent" ? "accent" : "text"
					}}>
					{title}
				</Text>
			) : null}
			{description ? (
				<Text
					style={{
						color: "textMuted"
					}}>
					{description}
				</Text>
			) : null}
		</Stack>
	)
}

export function renderShellFooter(footer: ReactNode | undefined) {
	if (!footer) {
		return null
	}

	return (
		<Box
			style={{
				border: {
					color: "border",
					style: "single"
				},
				paddingX: "1"
			}}>
			{typeof footer === "string" || typeof footer === "number" ? (
				<Text
					style={{
						color: "textMuted"
					}}>
					{footer}
				</Text>
			) : (
				footer
			)}
		</Box>
	)
}

export function renderHeaderRow(
	title: ReactNode,
	kicker: ReactNode | undefined,
	description: ReactNode | undefined,
	trailing: ReactNode | undefined
) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{kicker ? (
				<Text
					style={{
						color: "accent"
					}}>
					{kicker}
				</Text>
			) : null}
			<Flex
				style={{
					gap: "1"
				}}>
				<Box
					style={{
						grow: 1
					}}>
					<Text
						style={{
							bold: true
						}}>
						{title}
					</Text>
				</Box>
				{trailing ? <Box>{trailing}</Box> : null}
			</Flex>
			{description ? (
				<Text
					style={{
						color: "textMuted"
					}}>
					{description}
				</Text>
			) : null}
		</Stack>
	)
}
