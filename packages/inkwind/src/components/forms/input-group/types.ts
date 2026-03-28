import type { PropsWithChildren, ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type InputGroupProps = PropsWithChildren<{
	readonly prefix?: ReactNode
	readonly style?: BaseStyle
	readonly suffix?: ReactNode
}>
