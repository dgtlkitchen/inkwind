import type { IntentTone, ThemeRole } from "../../../../src/tokens/types.ts"

export function createColorRoleCases() {
	return [
		{
			expected: "cyan" as const,
			name: "resolveColorToken returns semantic accent colors",
			role: "accent" as ThemeRole
		},
		{
			expected: "yellow" as const,
			name: "resolveColorToken returns focus ring roles",
			role: "focusRing" as ThemeRole
		}
	]
}

export function createToneAliasCases() {
	return [
		{
			expected: {
				border: "danger",
				surface: "dangerContrast",
				text: "danger"
			},
			intent: "danger" as IntentTone,
			name: "resolveIntentTone returns semantic danger aliases"
		},
		{
			expected: {
				border: "border",
				surface: "surfaceRaised",
				text: "text"
			},
			intent: "neutral" as IntentTone,
			name: "resolveIntentTone returns neutral aliases"
		}
	]
}

export function createContrastRoleCases() {
	return [
		{
			expected: "black" as const,
			name: "contrast aliases stay terminal-safe for accent tones",
			role: "accentContrast" as ThemeRole
		},
		{
			expected: "black" as const,
			name: "contrast aliases stay terminal-safe for warning tones",
			role: "warningContrast" as ThemeRole
		}
	]
}
