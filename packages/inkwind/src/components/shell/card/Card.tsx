import { Stack } from "../../../primitives/stack/Stack.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { createShellSurfaceStyle, renderShellFooter, renderShellHeading } from "../shared.tsx"
import type { CardProps } from "./types.ts"

export function Card({ children, description, footer, style, title, tone = "neutral" }: CardProps) {
	return (
		<Stack
			style={{
				...createShellSurfaceStyle(style, tone),
				gap: "1"
			}}>
			{renderShellHeading(title, description, tone)}
			{renderOptionalContent(children)}
			{renderShellFooter(footer)}
		</Stack>
	)
}
