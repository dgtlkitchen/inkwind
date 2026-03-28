import { describe, expect, test } from "bun:test"
import { renderToString } from "ink"
import { createAnimationValue } from "../../../src/animation/values/create.ts"
import { Box } from "../../../src/primitives/box/Box.tsx"
import { Center } from "../../../src/primitives/center/Center.tsx"
import { Flex } from "../../../src/primitives/flex/Flex.tsx"
import { Separator } from "../../../src/primitives/separator/Separator.tsx"
import { Spacer } from "../../../src/primitives/spacer/Spacer.tsx"
import { Text } from "../../../src/primitives/text/Text.tsx"
import { InkwindProvider } from "../../../src/runtime/provider/provider.tsx"
import {
	createAnimatedPrimitiveCases,
	createCenterCases,
	createPrimitiveRenderCases,
	createSeparatorBoundaryCases,
	createSeparatorRenderCases,
	createSpacerCases
} from "../../setup/fixtures/primitives/cases.ts"

describe("primitives", () => {
	test.each(createPrimitiveRenderCases())("$name", ({ renderText }) => {
		const output = renderToString(
			<InkwindProvider>
				<Box
					style={{
						border: {
							color: "border",
							style: "single"
						},
						paddingX: "1"
					}}>
					<Text>{renderText}</Text>
					<Separator />
				</Box>
			</InkwindProvider>
		)

		expect(output).toContain(renderText)
		expect(output).toContain("─")
	})

	test.each(createSeparatorBoundaryCases())("$name", ({ length }) => {
		expect(() =>
			renderToString(
				<InkwindProvider>
					<Separator length={length} />
				</InkwindProvider>
			)
		).not.toThrow()
	})

	test.each(createSeparatorRenderCases())("$name", ({ axis, expected, length }) => {
		const output = renderToString(
			<InkwindProvider>
				<Separator
					axis={axis}
					length={length}
				/>
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})

	test.each(createAnimatedPrimitiveCases())("$name", ({ afterPadding, beforePadding }) => {
		const paddingX = createAnimationValue(beforePadding)
		const renderTree = () =>
			renderToString(
				<InkwindProvider>
					<Box
						animatedStyle={{
							paddingX
						}}>
						<Text>X</Text>
					</Box>
				</InkwindProvider>
			)
		const compactOutput = renderTree()

		paddingX.set(afterPadding)
		const paddedOutput = renderTree()

		expect(paddedOutput.length).toBeGreaterThan(compactOutput.length)
	})
})

describe("primitives/layout", () => {
	test.each(createCenterCases())("$name", ({ expected, style }) => {
		const output = renderToString(
			<InkwindProvider>
				<Center
					axis="horizontal"
					style={style}>
					<Text>X</Text>
				</Center>
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})

	test.each(createSpacerCases())("$name", ({ expected, size, style }) => {
		const output = renderToString(
			<InkwindProvider>
				<Flex>
					<Text>A</Text>
					<Spacer
						size={size}
						style={style}
					/>
					<Text>B</Text>
				</Flex>
			</InkwindProvider>
		)

		expect(output).toContain(expected)
	})
})
