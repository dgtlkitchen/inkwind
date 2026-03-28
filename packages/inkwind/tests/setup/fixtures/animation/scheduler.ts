export function createFrameLoopCases() {
	return [
		{
			frames: 48,
			name: "flushAnimationFrame advances spring-driven values without a RAF bridge",
			target: 18
		}
	]
}

export function createAnimationClockErrorCases() {
	return [
		{
			maxFps: Number.NaN,
			name: "retainAnimationClock rejects NaN fps values"
		},
		{
			maxFps: 0,
			name: "retainAnimationClock rejects zero fps values"
		}
	]
}

export function createAnimationClockCases() {
	return [
		{
			maxFps: 30,
			name: "retainAnimationClock returns a release function for valid configs"
		}
	]
}
