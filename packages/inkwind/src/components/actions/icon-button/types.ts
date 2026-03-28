import type { ReactNode } from "react"
import type { ButtonProps } from "../button/types.ts"

export type IconButtonProps = Omit<ButtonProps, "children"> & {
	readonly icon: ReactNode
	readonly label?: ReactNode
}
