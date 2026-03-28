import { useEffect, useState, useTransition } from "react"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderFeedbackBlock, resolveFeedbackPalette } from "../shared.tsx"
import type { SpinnerProps } from "./types.ts"

const DEFAULT_FRAMES = [
	"⠋",
	"⠙",
	"⠹",
	"⠸",
	"⠼",
	"⠴",
	"⠦",
	"⠧",
	"⠇",
	"⠏"
] as const

export function Spinner({
	frames = DEFAULT_FRAMES,
	interval = 80,
	label,
	style,
	tone = "accent"
}: SpinnerProps) {
	const palette = resolveFeedbackPalette(tone)
	const [frameIndex, setFrameIndex] = useState(0)
	const [, startTransition] = useTransition()

	useEffect(() => {
		const frameTimer = setInterval(() => {
			startTransition(() => {
				setFrameIndex((current) => (current + 1) % frames.length)
			})
		}, interval)

		return () => {
			clearInterval(frameTimer)
		}
	}, [
		frames,
		interval,
		startTransition
	])

	return renderFeedbackBlock({
		children: (
			<Text
				style={{
					color: palette.text
				}}>
				{frames[frameIndex]}
				{label ? ` ${label}` : ""}
			</Text>
		),
		style,
		tone
	})
}
