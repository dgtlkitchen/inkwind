import { Flex } from "../../../primitives/flex/Flex.tsx"
import { Stack } from "../../../primitives/stack/Stack.tsx"
import { Text } from "../../../primitives/text/Text.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import type { FieldPartProps, FieldProps } from "./types.ts"

function FieldLabel({ children, style }: FieldPartProps) {
	return (
		<Text
			style={{
				...style,
				bold: true
			}}>
			{children}
		</Text>
	)
}

function FieldDescription({ children, style }: FieldPartProps) {
	return (
		<Text
			style={{
				...style,
				color: "textMuted"
			}}>
			{children}
		</Text>
	)
}

function FieldError({ children, style }: FieldPartProps) {
	return (
		<Text
			style={{
				...style,
				color: "danger"
			}}>
			{children}
		</Text>
	)
}

function FieldGroup({ children, style }: FieldPartProps) {
	return (
		<Stack
			style={{
				...style,
				gap: "1"
			}}>
			{children}
		</Stack>
	)
}

function renderFieldMeta({
	description,
	error,
	label
}: Pick<FieldProps, "description" | "error" | "label">) {
	if (!(label || description || error)) {
		return null
	}

	return (
		<FieldGroup>
			{label ? <FieldLabel>{label}</FieldLabel> : null}
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{error ? <FieldError>{error}</FieldError> : null}
		</FieldGroup>
	)
}

function Field({
	children,
	description,
	error,
	label,
	orientation = "vertical",
	style
}: FieldProps) {
	const content = renderOptionalContent(children)
	const meta = renderFieldMeta({
		description,
		error,
		label
	})

	if (orientation === "horizontal") {
		return (
			<Flex
				style={{
					...style,
					gap: "2"
				}}>
				{meta}
				{content}
			</Flex>
		)
	}

	return (
		<FieldGroup style={style}>
			{meta}
			{content}
		</FieldGroup>
	)
}

export { Field, FieldDescription, FieldError, FieldGroup, FieldLabel }
