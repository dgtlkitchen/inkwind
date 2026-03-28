import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { DescriptionListProps } from "./types.ts"

export function DescriptionList({ items, style }: DescriptionListProps) {
	return (
		<Box
			style={{
				...style,
				border: {
					color: "border",
					style: "single"
				},
				paddingX: "1",
				paddingY: "1"
			}}>
			<Stack
				style={{
					gap: "1"
				}}>
				{items.map((item) => (
					<Stack
						key={item.id}
						style={{
							gap: "1"
						}}>
						{renderOptionalContent(item.term, {
							bold: true
						})}
						{renderOptionalContent(item.description, {
							color: "textMuted"
						})}
					</Stack>
				))}
			</Stack>
		</Box>
	)
}
