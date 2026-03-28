import { Flex } from "../../../primitives/flex/Flex.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { Button } from "../button/Button.tsx"
import type { IconButtonProps } from "./types.ts"

export function IconButton({ icon, label, ...props }: IconButtonProps) {
	return (
		<Button {...props}>
			<Flex
				style={{
					gap: "1"
				}}>
				{renderOptionalContent(icon)}
				{label ? renderOptionalContent(label) : null}
			</Flex>
		</Button>
	)
}
