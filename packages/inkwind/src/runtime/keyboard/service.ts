import type { KeyBinding, KeyboardService, PressIntent } from "../types.ts"

function isActivationKey(input: string, key: Record<string, boolean | undefined>) {
	return Boolean(key.return) || input === " "
}

function resolveDirectionalBinding(
	key: Record<string, boolean | undefined>,
	orientation: "horizontal" | "vertical"
): KeyBinding | undefined {
	if (orientation === "horizontal") {
		if (key.leftArrow) {
			return "move-previous"
		}

		if (key.rightArrow) {
			return "move-next"
		}
	}

	if (key.upArrow) {
		return "move-previous"
	}

	if (key.downArrow) {
		return "move-next"
	}
}

function resolvePressIntent(
	input: string,
	key: Record<string, boolean | undefined>
): PressIntent | undefined {
	if (key.escape) {
		return "dismiss"
	}

	if (key.return) {
		return "activate"
	}

	if (input === " ") {
		return "toggle"
	}
}

export function createKeyboardService(): KeyboardService {
	return {
		resolveCollectionBinding: (input, key, orientation) => {
			const directional = resolveDirectionalBinding(key, orientation)
			if (directional) {
				return directional
			}

			if (key.escape) {
				return "dismiss"
			}

			if (isActivationKey(input, key)) {
				return "activate"
			}
		},
		resolvePressIntent
	}
}
