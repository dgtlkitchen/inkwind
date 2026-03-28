import { Stack } from "../../../primitives/stack/Stack.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { createShellSurfaceStyle, renderShellFooter, renderShellHeading } from "../shared.tsx"
import type { PanelProps } from "./types.ts"

export function Panel({
	children,
	description,
	footer,
	style,
	title,
	tone = "neutral"
}: PanelProps) {
	return (
		<Stack
			style={createShellSurfaceStyle(
				{
					...style,
					background: "surface",
					gap: "1"
				},
				tone
			)}>
			{renderShellHeading(title, description, tone)}
			{renderOptionalContent(children)}
			{renderShellFooter(footer)}
		</Stack>
	)
}
