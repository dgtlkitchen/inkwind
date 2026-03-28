import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { AppFooterProps } from "./types.ts"

function renderFooterCenterContent(
	children: AppFooterProps["children"],
	hint: AppFooterProps["hint"]
) {
	if (children) {
		return renderOptionalContent(children)
	}

	if (hint) {
		return (
			<Text
				style={{
					color: "textMuted"
				}}>
				{hint}
			</Text>
		)
	}

	return null
}

export function Footer({ children, hint, style, trailing }: AppFooterProps) {
	return (
		<Flex
			style={{
				...style,
				border: {
					color: "border",
					style: "single"
				},
				gap: "1",
				paddingX: "1",
				paddingY: "1"
			}}>
			<Flex
				style={{
					grow: 1
				}}>
				{renderFooterCenterContent(children, hint)}
			</Flex>
			{trailing ? renderOptionalContent(trailing) : null}
		</Flex>
	)
}
