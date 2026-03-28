import type { CursorPosition, DOMElement } from "ink"

const EDGE_LEFT = 0
const EDGE_TOP = 1

function getAbsoluteBorderPosition(node: DOMElement | null | undefined) {
	let currentNode = node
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

	return {
		x,
		y
	}
}

export function resolveCursorPosition(
	node: DOMElement | null | undefined,
	line: number,
	column: number
): CursorPosition | undefined {
	if (!node?.yogaNode) {
		return
	}

	const border = getAbsoluteBorderPosition(node)
	if (!border) {
		return
	}

	return {
		x:
			border.x +
			node.yogaNode.getComputedBorder(EDGE_LEFT) +
			node.yogaNode.getComputedPadding(EDGE_LEFT) +
			column,
		y:
			border.y +
			node.yogaNode.getComputedBorder(EDGE_TOP) +
			node.yogaNode.getComputedPadding(EDGE_TOP) +
			line
	}
}
