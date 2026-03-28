import type { InputProps } from "../input/types.ts"

export type PasswordInputProps = InputProps & {
	readonly defaultRevealed?: boolean
	readonly mask?: string
	readonly onRevealChange?: (revealed: boolean) => void
	readonly revealed?: boolean
}
