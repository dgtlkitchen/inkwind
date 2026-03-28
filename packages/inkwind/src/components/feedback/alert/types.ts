import type { PropsWithChildren } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"
import type { IntentTone } from "../../../tokens/types.ts"

export type AlertProps = PropsWithChildren<{
	readonly intent?: IntentTone
	readonly style?: BaseStyle
	readonly title?: string
}>
