export function createAnimationPresetCases() {
	return [
		{
			name: "animationPresets retain the canonical fast token mapping",
			preset: "fast" as const
		},
		{
			name: "animationPresets retain the canonical normal token mapping",
			preset: "normal" as const
		}
	]
}

export function createAnimatedStyleStoreCases() {
	return [
		{
			initial: 1.2,
			name: "createAnimatedStyleStore only emits when quantized terminal output changes",
			nextDiscrete: 2.2,
			nextEquivalent: 1.4
		}
	]
}
