export function createAnimationErrorCases() {
	return [
		{
			code: "animation_clock_invalid_fps" as const,
			context: {
				fps: 0
			},
			name: "animation errors retain invalid fps metadata"
		},
		{
			code: "animation_motion_integration_failed" as const,
			context: {
				cause: "propEffect"
			},
			name: "animation errors retain Motion integration metadata"
		}
	]
}
