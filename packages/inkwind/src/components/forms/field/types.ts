import type { PropsWithChildren, ReactNode } from "react"
import type { BaseStyle } from "../../../styling/types/index.ts"

export type FieldOrientation = "horizontal" | "vertical"

export type FieldPartProps = PropsWithChildren<{
	readonly style?: BaseStyle
}>

export type FieldProps = PropsWithChildren<{
	readonly description?: ReactNode
	readonly error?: ReactNode
	readonly label?: ReactNode
	readonly orientation?: FieldOrientation
	readonly style?: BaseStyle
}>
