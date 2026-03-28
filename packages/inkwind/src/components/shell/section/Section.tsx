import { Stack } from "../../../primitives/stack/Stack.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { createShellSurfaceStyle, renderShellFooter, renderShellHeading } from "../shared.tsx"
import type { SectionProps } from "./types.ts"

export function Section({
	children,
	description,
	footer,
	style,
	title,
	tone = "neutral"
}: SectionProps) {
	return (
		<Stack
			style={createShellSurfaceStyle(
				{
					...style,
					background: "canvas",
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
