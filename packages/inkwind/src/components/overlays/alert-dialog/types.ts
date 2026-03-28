import type { DialogProps } from "../dialog/types.ts"

export type AlertDialogProps = Omit<DialogProps, "children"> & {
	readonly actionLabel?: string
	readonly cancelLabel?: string
	readonly children?: DialogProps["children"]
	readonly onAction?: () => void
	readonly onCancel?: () => void
}
