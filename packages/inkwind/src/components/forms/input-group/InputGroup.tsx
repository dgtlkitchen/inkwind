import { Box } from "../../../primitives/box/Box.tsx"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { InputGroupProps } from "./types.ts"

function renderAdornment(content: InputGroupProps["prefix"] | InputGroupProps["suffix"]) {
	if (typeof content === "string" || typeof content === "number") {
		return (
			<Text
				style={{
					color: "textMuted"
				}}>
				{content}
			</Text>
		)
	}

	return renderOptionalContent(content)
}

export function InputGroup({ children, prefix, style, suffix }: InputGroupProps) {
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
			<Flex
				style={{
					gap: "1"
				}}>
				{prefix ? renderAdornment(prefix) : null}
				<Box
					style={{
						grow: 1
					}}>
					{renderOptionalContent(children)}
				</Box>
				{suffix ? renderAdornment(suffix) : null}
			</Flex>
		</Box>
	)
}
