import type { ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { IntentTone } from "../../../tokens/types.ts"

export type StatProps = {
	readonly change?: ReactNode
	readonly description?: ReactNode
	readonly label: ReactNode
	readonly style?: BaseStyle
	readonly tone?: IntentTone | "accent" | "neutral"
	readonly value: ReactNode
}
