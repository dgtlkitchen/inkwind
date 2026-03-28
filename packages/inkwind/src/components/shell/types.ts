import type { PropsWithChildren, ReactNode } from "react"
import type { BaseStyle } from "../../styling/types/index.ts"

export type ShellTone = "accent" | "danger" | "info" | "neutral" | "success" | "warning"

export type ShellSurfaceProps = PropsWithChildren<{
	readonly description?: ReactNode
	readonly footer?: ReactNode
	readonly style?: BaseStyle
	readonly title?: ReactNode
	readonly tone?: ShellTone
}>

export type HeaderProps = PropsWithChildren<{
	readonly description?: ReactNode
	readonly kicker?: ReactNode
	readonly style?: BaseStyle
	readonly title: ReactNode
	readonly trailing?: ReactNode
}>

export type FooterProps = PropsWithChildren<{
	readonly hint?: ReactNode
	readonly style?: BaseStyle
	readonly trailing?: ReactNode
}>

export type PageProps = PropsWithChildren<{
	readonly footer?: ReactNode
	readonly style?: BaseStyle
	readonly subtitle?: ReactNode
	readonly title?: ReactNode
}>
