import type { BaseStyle, BoxStyle, TextStyle } from "../types/index.ts"
import { isTextStyleField } from "./fields.ts"

/**
 * Splits one mixed style object into box-safe and text-safe subsets.
 */
export function splitBoxTextStyle(style?: BaseStyle) {
	const boxStyle: Record<string, unknown> = {}
	const textStyle: Record<string, unknown> = {}

	for (const [field, value] of Object.entries(style ?? {}) as [
		keyof BaseStyle,
		BaseStyle[keyof BaseStyle]
	][]) {
		if (value === undefined) {
			continue
		}

		if (field === "background" || isTextStyleField(field)) {
			textStyle[field] = value
		}

		if (!isTextStyleField(field)) {
			boxStyle[field] = value
		}
	}

	return {
		boxStyle: boxStyle as BoxStyle,
		textStyle: textStyle as TextStyle
	}
}
