import { Stack } from "../../../primitives/stack/Stack.tsx"
import { renderOptionalContent } from "../../shared/content.tsx"
import { Footer } from "../footer/Footer.tsx"
import { Header } from "../header/Header.tsx"
import type { AppPageProps } from "./types.ts"

export function Page({ children, footer, style, subtitle, title }: AppPageProps) {
	return (
		<Stack
			style={{
				...style,
				gap: "1",
				paddingX: "1",
				paddingY: "1"
			}}>
			{title ? (
				<Header
					description={subtitle}
					title={title}
				/>
			) : null}
			{renderOptionalContent(children)}
			{footer ? <Footer>{footer}</Footer> : null}
		</Stack>
	)
}
