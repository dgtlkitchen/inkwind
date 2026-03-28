import { Children, cloneElement, isValidElement, type ReactNode } from "react"
import { formatError } from "../../../errors/format.ts"
import { Box } from "../../../primitives/box/Box.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { useRuntimePress } from "../../../runtime/keyboard/hooks.ts"
import { buttonRecipe } from "../../../styling/recipes/components/index.ts"
import { useRecipeStyle } from "../../../styling/recipes/index.ts"
import { splitBoxTextStyle } from "../../../styling/style/split.ts"
import type { BaseStyle, TextStyle } from "../../../styling/types/index.ts"
import { runButtonPress } from "./errors.ts"
import type { ButtonProps } from "./types.ts"

function resolveButtonState(disabled: boolean | undefined, selected: boolean | undefined) {
	if (selected) {
		return "selected" as const
	}

	if (disabled) {
		return "disabled" as const
	}

	return "default" as const
}

function reportButtonError(error: Parameters<typeof formatError>[0]) {
	process.stderr.write(`${formatError(error)}\n`)
}

function applyButtonTextStyle(children: ReactNode, style: TextStyle): ReactNode {
	return Children.map(children, (child) => {
		if (
			!isValidElement<{
				readonly children?: ReactNode
				readonly style?: TextStyle
			}>(child)
		) {
			return child
		}

		const nextChildren =
			child.props.children === undefined
				? child.props.children
				: applyButtonTextStyle(child.props.children, style)

		if (child.type === Text) {
			return cloneElement(
				child,
				{
					style: {
						...style,
						...child.props.style
					}
				},
				nextChildren
			)
		}

		if (nextChildren === child.props.children) {
			return child
		}

		return cloneElement(child, undefined, nextChildren)
	})
}

function renderButtonContent(children: ButtonProps["children"], style: TextStyle) {
	return typeof children === "string" || typeof children === "number" ? (
		<Text style={style}>{children}</Text>
	) : (
		applyButtonTextStyle(children, style)
	)
}

export function createButtonStyles(
	disabled: boolean | undefined,
	recipeStyle: BaseStyle,
	selected: boolean | undefined,
	style: ButtonProps["style"]
) {
	const surfaceStyle: BaseStyle = {
		...recipeStyle,
		...style,
		...(disabled
			? {
					color: "textMuted",
					dim: true
				}
			: undefined),
		...(selected
			? {
					border: {
						color: "focus",
						style: "single"
					}
				}
			: undefined)
	}

	return splitBoxTextStyle(surfaceStyle)
}

/**
 * Button with keyboard-first `Enter` and `Space` activation semantics.
 */
export function Button({
	children,
	description,
	disabled,
	onPress,
	selected,
	size,
	style,
	tone = "accent",
	variant
}: ButtonProps) {
	const active = isButtonActive(disabled, selected)

	useRuntimePress({
		active,
		onIntent: (intent) => {
			if (intent === "activate" || intent === "toggle") {
				runButtonPress(onPress).match(
					() => undefined,
					(error) => {
						reportButtonError(error)
					}
				)
			}
		}
	})

	const recipe = useRecipeStyle(
		buttonRecipe,
		{
			size,
			state: resolveButtonState(disabled, selected),
			tone,
			variant
		},
		style
	)
	if (recipe.error) {
		throw recipe.error
	}
	const { boxStyle, textStyle } = createButtonStyles(disabled, recipe.style, selected, undefined)

	return (
		<Stack
			style={{
				gap: "1"
			}}>
			<Box style={boxStyle}>{renderButtonContent(children, textStyle)}</Box>
			{description ? (
				<Text
					style={{
						color: "textMuted"
					}}>
					{description}
				</Text>
			) : null}
		</Stack>
	)
}

export function isButtonActive(disabled: boolean | undefined, selected: boolean | undefined) {
	return !disabled && (selected ?? true)
}
