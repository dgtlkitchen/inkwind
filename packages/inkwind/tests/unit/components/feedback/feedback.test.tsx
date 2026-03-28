import { describe, expect, test } from "bun:test"
import { renderToString } from "ink"
import { Children, isValidElement, type ReactNode } from "react"
import {
	Alert,
	createAlertStyles,
	renderAlertContent
} from "../../../../src/components/feedback/alert/Alert.tsx"
import {
	Badge,
	createBadgeStyles,
	renderBadgeContent
} from "../../../../src/components/feedback/badge/Badge.tsx"
import { Text } from "../../../../src/primitives/text/Text.tsx"
import { InkwindProvider } from "../../../../src/runtime/provider/provider.tsx"
import type { TextStyle } from "../../../../src/styling/types/index.ts"
import {
	createFeedbackCases,
	createFeedbackInvalidCases,
	createFeedbackStyleCases
} from "../../../setup/fixtures/components/feedback/cases.ts"

function findTextStyle(node: ReactNode, label: string): TextStyle | undefined {
	for (const child of Children.toArray(node)) {
		if (
			!isValidElement<{
				readonly children?: ReactNode
				readonly style?: TextStyle
			}>(child)
		) {
			continue
		}

		if (child.type === Text && child.props.children === label) {
			return child.props.style
		}

		const nested = findTextStyle(child.props.children, label)
		if (nested) {
			return nested
		}
	}
}

function renderFeedbackText(title: string, badge: string) {
	return renderToString(
		<InkwindProvider>
			<Alert
				intent="info"
				title={title}>
				Everything looks good.
			</Alert>
			<Badge>{badge}</Badge>
		</InkwindProvider>
	)
}

function renderNestedFeedback() {
	return renderToString(
		<InkwindProvider>
			<Alert title="Status">
				<Text>Nested alert</Text>
			</Alert>
			<Badge>
				<Text>Nested badge</Text>
			</Badge>
		</InkwindProvider>
	)
}

function readNestedFeedbackStyles() {
	const alertStyles = createAlertStyles("danger", undefined)._unsafeUnwrap()
	const badgeStyles = createBadgeStyles("warning", undefined)._unsafeUnwrap()

	return {
		alert: renderAlertContent(<Text>Nested alert</Text>, alertStyles.textStyle),
		badge: renderBadgeContent(<Text>Nested badge</Text>, badgeStyles.textStyle)
	}
}

describe("components/feedback/content", () => {
	test.each(createFeedbackCases())("$name", ({ badge, title }) => {
		const output = renderFeedbackText(title, badge)

		expect(output).toContain(title)
		expect(output).toContain(badge)
	})

	test("Alert and Badge accept pre-rendered node content", () => {
		const output = renderNestedFeedback()

		expect(output).toContain("Nested alert")
		expect(output).toContain("Nested badge")
	})

	test("Alert and Badge apply recipe text styles to nested Text children", () => {
		const { alert, badge } = readNestedFeedbackStyles()

		expect(findTextStyle(alert, "Nested alert")).toMatchObject({
			background: "dangerContrast",
			color: "danger"
		})
		expect(findTextStyle(badge, "Nested badge")).toMatchObject({
			background: "warning",
			color: "warningContrast"
		})
	})

	test.each(createFeedbackInvalidCases())("$name", ({ code, kind, module }) => {
		try {
			renderToString(
				<InkwindProvider>
					{kind === "alert" ? (
						<Alert
							intent={"critical" as never}
							title="Broken">
							Broken
						</Alert>
					) : (
						<Badge tone={"ghost" as never}>Broken</Badge>
					)}
				</InkwindProvider>
			)
		} catch (error) {
			expect(error).toMatchObject({
				code,
				module
			})
			return
		}

		throw new Error(`Expected ${kind} to throw for invalid runtime recipe selections.`)
	})
})

describe("components/feedback/styles", () => {
	test.each(createFeedbackStyleCases())("$name", ({
		alertExpected,
		badgeExpected,
		intent,
		tone
	}) => {
		const alertStyles = createAlertStyles(intent, undefined)._unsafeUnwrap()
		const badgeStyles = createBadgeStyles(tone, undefined)._unsafeUnwrap()

		expect(alertStyles.boxStyle).toMatchObject(alertExpected.boxStyle)
		expect(alertStyles.boxStyle).not.toHaveProperty("color")
		expect(alertStyles.textStyle).toMatchObject(alertExpected.textStyle)

		expect(badgeStyles.boxStyle).toMatchObject(badgeExpected.boxStyle)
		expect(badgeStyles.boxStyle).not.toHaveProperty("color")
		expect(badgeStyles.textStyle).toMatchObject(badgeExpected.textStyle)
	})
})
