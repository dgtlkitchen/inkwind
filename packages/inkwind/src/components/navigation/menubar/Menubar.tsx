import { useInput } from "ink"
import { useId, useRef, useState, useTransition } from "react"
import { formatError } from "../../../errors/format.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimeFocus } from "../../../runtime/focus/hooks.ts"
import { runMenubarSelect } from "./errors.ts"
import type { MenubarProps } from "./types.ts"

type MenubarAction =
	| {
			readonly kind:
				| "close"
				| "next-item"
				| "next-menu"
				| "open"
				| "previous-item"
				| "previous-menu"
				| "select"
	  }
	| {
			readonly kind: "skip"
	  }

function resolveMenubarAction({
	input,
	key,
	open
}: {
	readonly input: string
	readonly key: Parameters<Parameters<typeof useInput>[0]>[1]
	readonly open: boolean
}): MenubarAction {
	if (key.leftArrow) {
		return {
			kind: "previous-menu"
		}
	}

	if (key.rightArrow) {
		return {
			kind: "next-menu"
		}
	}

	if (!open && (key.downArrow || key.return || input === " ")) {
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
			kind: "next-item"
		}
	}

	if (key.upArrow) {
		return {
			kind: "previous-item"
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

function resolveMenubarItemColor(disabled: boolean | undefined, selected: boolean) {
	if (selected) {
		return "accentContrast"
	}

	if (disabled) {
		return "textMuted"
	}

	return "text"
}

function reportMenubarError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function applyMenubarAction({
	action,
	activeItem,
	menuIndex,
	menus,
	onSelect,
	setItemIndex,
	setMenuIndex,
	setOpen,
	startTransition
}: {
	readonly action: MenubarAction
	readonly activeItem: MenubarProps["menus"][number]["items"][number] | undefined
	readonly menuIndex: number
	readonly menus: MenubarProps["menus"]
	readonly onSelect: MenubarProps["onSelect"]
	readonly setItemIndex: (update: (current: number) => number) => void
	readonly setMenuIndex: (update: (current: number) => number) => void
	readonly setOpen: (open: boolean) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	if (action.kind === "skip") {
		return
	}

	if (action.kind === "previous-menu" || action.kind === "next-menu") {
		const direction = action.kind === "next-menu" ? 1 : -1
		startTransition(() => {
			setMenuIndex((current) => (current + direction + menus.length) % Math.max(menus.length, 1))
			setItemIndex(() => 0)
		})
		return
	}

	if (action.kind === "open" || action.kind === "close") {
		startTransition(() => {
			setOpen(action.kind === "open")
		})
		return
	}

	if (action.kind === "next-item" || action.kind === "previous-item") {
		const direction = action.kind === "next-item" ? 1 : -1
		const itemCount = resolveItemCount(menus, menuIndex)
		startTransition(() => {
			setItemIndex((current) => (current + direction + itemCount) % itemCount)
		})
		return
	}

	if (!(activeItem && !activeItem.disabled)) {
		return
	}

	runMenubarSelect(onSelect, activeItem.id).match(
		() => undefined,
		(error) => {
			reportMenubarError(error)
		}
	)
	startTransition(() => {
		setOpen(false)
	})
}

function resolveItemCount(menus: MenubarProps["menus"], menuIndex: number) {
	return Math.max(menus[menuIndex]?.items.length ?? 1, 1)
}

function MenubarTabs({
	menuIndex,
	menus,
	style
}: {
	readonly menuIndex: number
	readonly menus: MenubarProps["menus"]
	readonly style: MenubarProps["style"]
}) {
	return (
		<Flex
			style={{
				...style,
				border: {
					color: "border",
					style: "single"
				},
				gap: "2",
				paddingX: "1",
				paddingY: "1"
			}}>
			{menus.map((menu, index) => (
				<Text
					key={menu.id}
					style={{
						bold: index === menuIndex,
						color: index === menuIndex ? "accent" : "text"
					}}>
					{menu.label}
				</Text>
			))}
		</Flex>
	)
}

function MenubarItems({
	activeMenu,
	itemIndex
}: {
	readonly activeMenu: MenubarProps["menus"][number]
	readonly itemIndex: number
}) {
	return (
		<Stack
			style={{
				gap: "1"
			}}>
			{activeMenu.items.map((item, index) => {
				const selected = index === itemIndex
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
									color: resolveMenubarItemColor(item.disabled, selected)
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

function useMenubarBindings({
	active,
	activeItem,
	menuIndex,
	menus,
	onSelect,
	open,
	setItemIndex,
	setMenuIndex,
	setOpen,
	startTransition
}: {
	readonly active: boolean
	readonly activeItem: MenubarProps["menus"][number]["items"][number] | undefined
	readonly menuIndex: number
	readonly menus: MenubarProps["menus"]
	readonly onSelect: MenubarProps["onSelect"]
	readonly open: boolean
	readonly setItemIndex: (update: (current: number) => number) => void
	readonly setMenuIndex: (update: (current: number) => number) => void
	readonly setOpen: (open: boolean) => void
	readonly startTransition: ReturnType<typeof useTransition>[1]
}) {
	useInput(
		(input, key) => {
			applyMenubarAction({
				action: resolveMenubarAction({
					input,
					key,
					open
				}),
				activeItem,
				menuIndex,
				menus,
				onSelect,
				setItemIndex,
				setMenuIndex,
				setOpen,
				startTransition
			})
		},
		{
			isActive: active
		}
	)
}

export function Menubar({ active = true, menus, onSelect, style }: MenubarProps) {
	const focusId = useRef(`menubar:${useId()}`).current
	const focus = useRuntimeFocus({
		active,
		autoFocus: active,
		id: focusId
	})
	const [menuIndex, setMenuIndex] = useState(0)
	const [itemIndex, setItemIndex] = useState(0)
	const [open, setOpen] = useState(false)
	const [, startTransition] = useTransition()
	const activeMenu = menus[menuIndex]
	const activeItem = activeMenu?.items[itemIndex]

	useMenubarBindings({
		active: active && focus.isFocused,
		activeItem,
		menuIndex,
		menus,
		onSelect,
		open,
		setItemIndex,
		setMenuIndex,
		setOpen,
		startTransition
	})

	return (
		<Stack
			style={{
				gap: "1"
			}}>
			<MenubarTabs
				menuIndex={menuIndex}
				menus={menus}
				style={style}
			/>
			{open && activeMenu ? (
				<MenubarItems
					activeMenu={activeMenu}
					itemIndex={itemIndex}
				/>
			) : null}
		</Stack>
	)
}
