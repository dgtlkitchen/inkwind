import { Children, cloneElement, isValidElement } from "react"
import { Box } from "../../../primitives/box/Box.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { badgeRecipe } from "../../../styling/recipes/components/index.ts"
import { resolveRecipe, useRecipeStyle } from "../../../styling/recipes/index.ts"
import { splitBoxTextStyle } from "../../../styling/style/split.ts"
import type { StylingResult, TextStyle } from "../../../styling/types/index.ts"
import type { BadgeProps } from "./types.ts"

export function renderBadgeContent(children: BadgeProps["children"], style: TextStyle) {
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

export function createBadgeStyles(
	tone: BadgeProps["tone"],
	style: BadgeProps["style"]
): StylingResult<ReturnType<typeof splitBoxTextStyle>> {
	return resolveRecipe(badgeRecipe, {
		tone
	}).map((recipeStyle) =>
		splitBoxTextStyle({
			...recipeStyle,
			...style
		})
	)
}

/**
 * Compact nearby status label.
 */
export function Badge({ children, style, tone = "neutral" }: BadgeProps) {
	const recipe = useRecipeStyle(
		badgeRecipe,
		{
			tone
		},
		style
	)
	if (recipe.error) {
		throw recipe.error
	}
	const { boxStyle, textStyle } = splitBoxTextStyle(recipe.style)

	return <Box style={boxStyle}>{renderBadgeContent(children, textStyle)}</Box>
}
