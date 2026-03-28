import { Box, Stack, Text } from "inkwind"
import type { PropsWithChildren } from "react"

export type SectionProps = PropsWithChildren<{
	readonly description?: string
	readonly title: string
}>

export function Section({ children, description, title }: SectionProps) {
	return (
		<Box
			style={{
				border: {
					color: "border",
					style: "single"
				},
				paddingX: "2",
				paddingY: "1"
			}}>
			<Stack
				style={{
					gap: "1"
				}}>
				<Text
					style={{
						bold: true
					}}>
					{title}
				</Text>
				{description ? (
					<Text
						style={{
							color: "textMuted"
						}}>
						{description}
					</Text>
				) : null}
				{children}
			</Stack>
		</Box>
	)
}
