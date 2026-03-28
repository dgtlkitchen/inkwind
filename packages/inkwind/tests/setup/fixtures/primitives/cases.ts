export function createPrimitiveRenderCases() {
	return [
		{
			name: "Box and Text render package surface content",
			renderText: "Primitive output"
		}
	]
}

export function createCenterCases() {
	return [
		{
			expected: "   X",
			name: "Center keeps horizontal centering on the row axis",
			style: {
				height: 3,
				width: 7
			}
		}
	]
}

export function createSpacerCases() {
	return [
		{
			expected: "A  B",
			name: "Spacer respects explicit width style without requiring size",
			style: {
				width: 2
			}
		},
		{
			expected: "AB",
			name: "Spacer clamps negative fixed sizes before applying layout",
			size: -1
		},
		{
			expected: "AB",
			name: "Spacer clamps non-finite fixed sizes before applying layout",
			size: Number.NaN
		}
	]
}

export function createSeparatorBoundaryCases() {
	return [
		{
			length: -1,
			name: "Separator clamps negative horizontal lengths instead of throwing"
		}
	]
}

export function createSeparatorRenderCases() {
	return [
		{
			axis: "vertical" as const,
			expected: "│\n│\n│",
			length: 3,
			name: "Separator repeats the vertical glyph for the requested length"
		}
	]
}

export function createAnimatedPrimitiveCases() {
	return [
		{
			afterPadding: 4,
			beforePadding: 1,
			name: "Box renders the latest animatedStyle snapshot through the style compiler"
		}
	]
}
