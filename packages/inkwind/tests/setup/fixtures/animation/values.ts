export function createAnimationValueCases() {
	return [
		{
			initial: 0,
			name: "createAnimationValue seeds a MotionValue with the initial value"
		},
		{
			initial: 4,
			name: "createAnimationValue preserves non-zero initial values"
		}
	]
}

export function createResolvedAnimationCases() {
	return [
		{
			expected: 6,
			kind: "motion" as const,
			name: "resolveAnimationValue unwraps Motion-backed values",
			value: 6
		},
		{
			expected: 3,
			kind: "static" as const,
			name: "resolveAnimationValue passes through static values",
			value: 3
		}
	]
}
