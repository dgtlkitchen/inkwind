import { useInput } from "ink"
import { useId, useRef, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { runDropdownMenuOpenChange, runDropdownMenuSelect } from "./errors.ts"
import type { DropdownMenuProps } from "./types.ts"

type DropdownAction =
	| {
			readonly kind: "close" | "next" | "open" | "previous" | "select"
	  }
	| {
			readonly kind: "skip"
	  }

function resolveDropdownAction({
	input,
	key,
	open
}: {
	readonly input: string
	readonly key: Parameters<Parameters<typeof useInput>[0]>[1]
	readonly open: boolean
}): DropdownAction {
	if (!open && (key.return || input === " " || key.downArrow)) {
		return {
			kind: "open"
		}
	}

	if (!open) {
		return {
			kind: "skip"
		}
	}

	if (key.escape) {
		return {
			kind: "close"
		}
	}

	if (key.downArrow) {
		return {
			kind: "next"
		}
	}

	if (key.upArrow) {
		return {
			kind: "previous"
		}
	}

	if (key.return || input === " ") {
		return {
			kind: "select"
		}
	}

	return {
		kind: "skip"
	}
}

function resolveDropdownItemColor(disabled: boolean | undefined, selected: boolean) {
	if (selected) {
		return "accentContrast"
	}

	if (disabled) {
		return "textMuted"
	}

	return "text"
}

function reportDropdownMenuError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function applyDropdownAction({
	action,
	items,
	onOpenChange,
	onSelect,
	selectedIndex,
	setOpen,
	setSelectedIndex,
	startTransition
}: {
	readonly action: DropdownAction
	readonly items: DropdownMenuProps["items"]
	readonly onOpenChange: DropdownMenuProps["onOpenChange"]
	readonly onSelect: DropdownMenuProps["onSelect"]
	readonly selectedIndex: number
	readonly setOpen: (open: boolean) => void
	readonly setSelectedIndex: (update: (current: number) => number) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	if (action.kind === "skip") {
		return
	}

	if (action.kind === "open" || action.kind === "close") {
		const nextOpen = action.kind === "open"
		startTransition(() => {
			setOpen(nextOpen)
		})
		runDropdownMenuOpenChange(onOpenChange, nextOpen).match(
			() => undefined,
			(error) => {
				reportDropdownMenuError(error)
			}
		)
		return
	}

	if (action.kind === "next" || action.kind === "previous") {
		const direction = action.kind === "next" ? 1 : -1
		startTransition(() => {
			setSelectedIndex(
				(current) => (current + direction + Math.max(items.length, 1)) % Math.max(items.length, 1)
			)
		})
		return
	}

	const selectedItem = items[selectedIndex]
	if (!(selectedItem && !selectedItem.disabled)) {
		return
	}

	runDropdownMenuSelect(onSelect, selectedItem.id).match(
		() => undefined,
		(error) => {
			reportDropdownMenuError(error)
		}
	)
	startTransition(() => {
		setOpen(false)
	})
	runDropdownMenuOpenChange(onOpenChange, false).match(
		() => undefined,
		(error) => {
			reportDropdownMenuError(error)
		}
	)
}

function DropdownMenuItems({
	items,
	selectedIndex
}: {
	readonly items: DropdownMenuProps["items"]
	readonly selectedIndex: number
}) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{items.map((item, index) => {
				const selected = index === selectedIndex
				return (
					<Box
						key={item.id}
						style={{
							background: selected ? "accent" : "canvas",
							paddingX: "1"
						}}>
						<Stack
							style={{
								gap: "1"
							}}>
							<Text
								style={{
									color: resolveDropdownItemColor(item.disabled, selected)
								}}>
								{item.label}
							</Text>
							{item.description ? (
								<Text
									style={{
										color: selected ? "accentContrast" : "textMuted"
									}}>
									{item.description}
								</Text>
							) : null}
						</Stack>
					</Box>
				)
			})}
		</Stack>
	)
}

function useDropdownMenuBindings({
	active,
	items,
	onOpenChange,
	onSelect,
	open,
	selectedIndex,
	setOpen,
	setSelectedIndex,
	startTransition
}: {
	readonly active: boolean
	readonly items: DropdownMenuProps["items"]
	readonly onOpenChange: DropdownMenuProps["onOpenChange"]
	readonly onSelect: DropdownMenuProps["onSelect"]
	readonly open: boolean
	readonly selectedIndex: number
	readonly setOpen: (open: boolean) => void
	readonly setSelectedIndex: (update: (current: number) => number) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	useInput(
		(input, key) => {
			applyDropdownAction({
				action: resolveDropdownAction({
					input,
					key,
					open
				}),
				items,
				onOpenChange,
				onSelect,
				selectedIndex,
				setOpen,
				setSelectedIndex,
				startTransition
			})
		},
		{
			isActive: active
		}
	)
}

export function DropdownMenu({
	active = true,
	defaultOpen = false,
	items,
	label,
	onOpenChange,
	onSelect,
	style
}: DropdownMenuProps) {
	const focusId = useRef(`dropdown-menu:${useId()}`).current
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		id: focusId
	})
	const [open, setOpen] = useState(defaultOpen)
	const [selectedIndex, setSelectedIndex] = useState(0)
	const [, startTransition] = useTransition()

	useDropdownMenuBindings({
		active: active && focus.isFocused,
		items,
		onOpenChange,
		onSelect,
		open,
		selectedIndex,
		setOpen,
		setSelectedIndex,
		startTransition
	})

	return (
		<Stack
			style={{
				gap: "1"
			}}>
			<Box
				style={{
					...style,
					border: {
						color: open ? "focus" : "border",
						style: "single"
					},
					paddingX: "1",
					paddingY: "1"
				}}>
				<Text>{label} ▾</Text>
			</Box>
			{open ? (
				<DropdownMenuItems
					items={items}
					selectedIndex={selectedIndex}
				/>
			) : null}
		</Stack>
	)
}
