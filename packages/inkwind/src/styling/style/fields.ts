import type { BaseStyle, TextStyleField } from "../types/index.ts"

export const TEXT_STYLE_FIELDS = [
	"bold",
	"color",
	"dim",
	"inverse",
	"italic",
	"truncate",
	"underline",
	"wrap"
] as const satisfies readonly TextStyleField[]

export const NON_NEGATIVE_SPACING_FIELDS = [
	"gap",
	"inset",
	"padding",
	"paddingBlock",
	"paddingInline"
] as const

export function isTextStyleField(field: keyof BaseStyle): field is TextStyleField {
	return TEXT_STYLE_FIELDS.includes(field as TextStyleField)
}
