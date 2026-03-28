import { Box, Center, Flex, Separator, Spacer, Stack, Text } from "inkwind"
import { animationPresets, useSpring, useTime, useTransform } from "inkwind/animation"
import { Section } from "../blocks/Section.tsx"

const PADDING_BASE = 1
const PADDING_OSCILLATION_MS = 240
const PADDING_SWING = 2

function AnimatedPrimitiveDemo() {
	const time = useTime()
	const paddingX = useSpring(
		useTransform(
			time,
			(latest: number) =>
				PADDING_BASE + (Math.sin(latest / PADDING_OSCILLATION_MS) + 1) * PADDING_SWING
		),
		animationPresets.normal
	)

	return (
		<Box
			animatedStyle={{
				paddingX
			}}
			style={{
				background: "surfaceRaised",
				border: {
					color: "accent",
					style: "single"
				}
			}}>
			<Text>Motion hooks now drive typed primitive style fields.</Text>
		</Box>
	)
}

export function PrimitivesPage() {
	return (
		<Section
			description="The base layer is fully typed and token-driven."
			title="Primitives">
			<Stack
				style={{
					gap: "1"
				}}>
				<Flex
					style={{
						gap: "1"
					}}>
					<Box
						style={{
							background: "surfaceRaised",
							paddingX: "1"
						}}>
						<Text>Box</Text>
					</Box>
					<Center
						style={{
							border: {
								color: "border",
								style: "single"
							},
							width: 12
						}}>
						<Text>Center</Text>
					</Center>
				</Flex>
				<Flex
					style={{
						gap: "1"
					}}>
					<Text>Flex</Text>
					<Spacer />
					<Text
						style={{
							color: "textMuted"
						}}>
						Spacer
					</Text>
				</Flex>
				<AnimatedPrimitiveDemo />
				<Separator />
				<Text
					style={{
						color: "textMuted",
						wrap: "wrap"
					}}>
					Typed spacing, border, layout, and text emphasis all compile through the same pipeline.
				</Text>
			</Stack>
		</Section>
	)
}
