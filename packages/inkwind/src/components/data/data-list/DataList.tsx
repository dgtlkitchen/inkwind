import { Box } from "../../../primitives/box/Box.tsx"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { DataListProps } from "./types.ts"

export function DataList({ items, style }: DataListProps) {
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
			{items.map((item) => (
				<Flex
					key={item.id}
					style={{
						gap: "2"
					}}>
					<Box
						style={{
							width: 18
						}}>
						{renderOptionalContent(item.label, {
							color: "textMuted"
						})}
					</Box>
					<Box
						style={{
							grow: 1
						}}>
						{renderOptionalContent(item.value)}
					</Box>
				</Flex>
			))}
		</Box>
	)
}
