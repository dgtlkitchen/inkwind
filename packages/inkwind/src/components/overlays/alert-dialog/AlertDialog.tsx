import { Stack } from "../../../primitives/stack/Stack.tsx"
import { ButtonGroup } from "../../actions/button-group/ButtonGroup.tsx"
import { Dialog } from "../dialog/Dialog.tsx"
import type { AlertDialogProps } from "./types.ts"

export function AlertDialog({
	actionLabel = "Confirm",
	cancelLabel = "Cancel",
	children,
	description,
	onAction,
	onCancel,
	onOpenChange,
	open,
	overlayId,
	style,
	title
}: AlertDialogProps) {
	return (
		<Dialog
			description={description}
			onOpenChange={onOpenChange}
			open={open}
			overlayId={overlayId}
			style={style}
			title={title}>
			<Stack
				style={{
					gap: "1"
				}}>
				{children}
				<ButtonGroup
					items={[
						{
							id: "cancel",
							label: cancelLabel,
							tone: "neutral",
							variant: "outline"
						},
						{
							id: "action",
							label: actionLabel,
							tone: "accent"
						}
					]}
					onPress={(id) => {
						if (id === "cancel") {
							onCancel?.()
							onOpenChange?.(false)
							return
						}

						onAction?.()
					}}
				/>
			</Stack>
		</Dialog>
	)
}
