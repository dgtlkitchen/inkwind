import { type DOMElement, measureElement } from "ink"
import type { Rect } from "../types.ts"

/**
 * Measures one Ink element into a runtime rect snapshot.
 */
export function measureRect(node: DOMElement | null | undefined): Rect | undefined {
	if (!node?.yogaNode) {
		return
	}

	let currentNode: DOMElement | undefined = node
	let x = 0
	let y = 0

	while (currentNode?.parentNode) {
		if (!currentNode.yogaNode) {
			return
		}

		x += currentNode.yogaNode.getComputedLeft()
		y += currentNode.yogaNode.getComputedTop()
		currentNode = currentNode.parentNode
	}

	const size = measureElement(node)
	return {
		height: size.height,
		width: size.width,
		x,
		y
	}
}
