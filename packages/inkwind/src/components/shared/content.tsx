import type { ReactNode } from "react"
import { Text } from "../../primitives/text/Text.tsx"
import type { TextStyle } from "../../styling/types/index.ts"

export function renderContent(content: ReactNode, style?: TextStyle) {
	if (typeof content === "string" || typeof content === "number") {
		return <Text style={style}>{content}</Text>
	}

	return content
}

export function renderOptionalContent(content: ReactNode | undefined, style?: TextStyle) {
	if (content === undefined || content === null) {
		return null
	}

	return renderContent(content, style)
}
