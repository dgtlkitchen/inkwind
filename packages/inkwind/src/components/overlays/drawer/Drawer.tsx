import { useInput } from "ink"
import { useEffect, useId, useRef } from "react"
import { createComponentId } from "../../../foundation/ids.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useInkwindRuntime, useRuntimeSelector } from "../../../runtime/provider/hooks.ts"
import type { OverlayId, Rect } from "../../../runtime/types.ts"
import type { DrawerProps } from "./types.ts"

function resolveDrawerRect(side: DrawerProps["side"], size: number, viewport: Rect) {
	if (side === "left") {
		return {
			height: viewport.height,
			width: size,
			x: viewport.x,
			y: viewport.y
		}
	}

	if (side === "right") {
		return {
			height: viewport.height,
			width: size,
			x: viewport.x + Math.max(viewport.width - size, 0),
			y: viewport.y
		}
	}

	if (side === "top") {
		return {
			height: size,
			width: viewport.width,
			x: viewport.x,
			y: viewport.y
		}
	}

	return {
		height: size,
		width: viewport.width,
		x: viewport.x,
		y: viewport.y + Math.max(viewport.height - size, 0)
	}
}

function syncDrawerOverlay(
	open: boolean,
	overlayId: OverlayId,
	rect: Rect,
	runtime: ReturnType<typeof useInkwindRuntime>
) {
	runtime.setOverlayOpen(overlayId, open)
	if (!open) {
		return
	}

	runtime.registerOverlay(overlayId, rect, {
		overlayId
	})
}

export function Drawer({
	active = true,
	children,
	description,
	onOpenChange,
	open,
	overlayId: overlayIdProp,
	side = "right",
	size = 28,
	style,
	title
}: DrawerProps) {
	const runtime = useInkwindRuntime()
	const viewport = useRuntimeSelector(runtime.geometryStore, (state) => state.viewport)
	const overlayId = useRef(overlayIdProp ?? createComponentId("drawer", useId())).current
	const rect = resolveDrawerRect(side, size, viewport)

	useEffect(() => {
		syncDrawerOverlay(open, overlayId, rect, runtime)
	}, [
		open,
		overlayId,
		rect,
		runtime
	])

	useInput(
		(_, key) => {
			if (active && open && key.escape) {
				onOpenChange?.(false)
			}
		},
		{
			isActive: active && open
		}
	)

	if (!open) {
		return null
	}

	return (
		<Box
			style={{
				...style,
				background: "surfaceRaised",
				border: {
					color: "focus",
					style: "double"
				},
				height: rect.height,
				left: rect.x,
				paddingX: "2",
				paddingY: "1",
				position: "absolute",
				top: rect.y,
				width: rect.width
			}}>
			<Stack
				style={{
					gap: "1"
				}}>
				<Text
					style={{
						bold: true
					}}>
					{title}
				</Text>
				{description ? (
					<Text
						style={{
							color: "textMuted"
						}}>
						{description}
					</Text>
				) : null}
				{children}
			</Stack>
		</Box>
	)
}
