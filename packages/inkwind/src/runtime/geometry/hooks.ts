import type { DOMElement } from "ink"
import { useLayoutEffect, useRef } from "react"
import type { Rect } from "../types.ts"
import { measureRect } from "./measure.ts"

type MeasureOptions = {
	readonly deps: readonly unknown[]
	readonly disabled?: boolean
	readonly onMeasure: (rect: Rect) => void
}

/**
 * Captures a Box ref and emits its measured runtime rect after layout.
 */
export function useMeasuredRect({ deps, disabled, onMeasure }: MeasureOptions) {
	const ref = useRef<DOMElement | null>(null)

	useLayoutEffect(() => {
		if (disabled) {
			return
		}

		const rect = measureRect(ref.current)
		if (rect) {
			onMeasure(rect)
		}
	}, [
		disabled,
		onMeasure,
		...deps
	])

	return ref
}
