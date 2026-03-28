export function createFeedbackCases() {
	return [
		{
			badge: "Stable",
			name: "Alert and Badge render feedback text",
			title: "Status"
		}
	]
}

export function createFeedbackStyleCases() {
	return [
		{
			alertExpected: {
				boxStyle: {
					background: "infoContrast"
				},
				textStyle: {
					background: "infoContrast",
					color: "info"
				}
			},
			badgeExpected: {
				boxStyle: {
					background: "surfaceRaised"
				},
				textStyle: {
					background: "surfaceRaised",
					color: "text"
				}
			},
			intent: "info" as const,
			name: "Alert and Badge split recipe surface styles into box and text output",
			tone: "neutral" as const
		},
		{
			alertExpected: {
				boxStyle: {
					background: "surfaceRaised"
				},
				textStyle: {
					background: "surfaceRaised",
					color: "text"
				}
			},
			badgeExpected: {
				boxStyle: {
					background: "danger"
				},
				textStyle: {
					background: "danger",
					color: "dangerContrast"
				}
			},
			intent: "neutral" as const,
			name: "Feedback tone splits danger badge styles without leaking text fields to the box",
			tone: "danger" as const
		}
	]
}

export function createFeedbackInvalidCases() {
	return [
		{
			code: "styling_unsupported_recipe_state" as const,
			kind: "alert" as const,
			module: "styling" as const,
			name: "Alert surfaces styling errors for invalid runtime recipe selections"
		},
		{
			code: "styling_unsupported_recipe_state" as const,
			kind: "badge" as const,
			module: "styling" as const,
			name: "Badge surfaces styling errors for invalid runtime recipe selections"
		}
	]
}
