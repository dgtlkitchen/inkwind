import { Children, cloneElement, isValidElement } from "react"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { alertRecipe } from "../../../styling/recipes/components/index.ts"
import { resolveRecipe, useRecipeStyle } from "../../../styling/recipes/index.ts"
import { splitBoxTextStyle } from "../../../styling/style/split.ts"
import type { StylingResult, TextStyle } from "../../../styling/types/index.ts"
import type { AlertProps } from "./types.ts"

export function renderAlertContent(children: AlertProps["children"], style: TextStyle) {
	return typeof children === "string" || typeof children === "number" ? (
		<Text style={style}>{children}</Text>
	) : (
		Children.map(children, (child) =>
			isValidElement<{
				readonly style?: TextStyle
			}>(child) && child.type === Text
				? cloneElement(child, {
						style: {
							...style,
							...(child.props.style ?? {})
						}
					})
				: child
		)
	)
}

export function createAlertStyles(
	intent: AlertProps["intent"],
	style: AlertProps["style"]
): StylingResult<ReturnType<typeof splitBoxTextStyle>> {
	return resolveRecipe(alertRecipe, {
		intent
	}).map((recipeStyle) =>
		splitBoxTextStyle({
			...recipeStyle,
			...style
		})
	)
}

/**
 * Block-level feedback surface with optional heading.
 */
export function Alert({ children, intent = "neutral", style, title }: AlertProps) {
	const recipe = useRecipeStyle(
		alertRecipe,
		{
			intent
		},
		style
	)
	if (recipe.error) {
		throw recipe.error
	}
	const { boxStyle, textStyle } = splitBoxTextStyle(recipe.style)

	return (
		<Box style={boxStyle}>
			<Stack
				style={{
					gap: "1"
				}}>
				{title ? (
					<Text
						style={{
							...textStyle,
							bold: true
						}}>
						{title}
					</Text>
				) : null}
				{renderAlertContent(children, textStyle)}
			</Stack>
		</Box>
	)
}
