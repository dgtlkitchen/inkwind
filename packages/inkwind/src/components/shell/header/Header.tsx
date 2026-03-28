import { Box } from "../../../primitives/box/Box.tsx"
import { renderHeaderRow } from "../shared.tsx"
import type { AppHeaderProps } from "./types.ts"

export function Header({ children, description, kicker, style, title, trailing }: AppHeaderProps) {
	return (
		<Box
			style={{
				...style,
				border: {
					color: "border",
					style: "single"
				},
				paddingX: "2",
				paddingY: "1"
			}}>
			{children ?? renderHeaderRow(title, kicker, description, trailing)}
		</Box>
	)
}
