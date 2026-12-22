/*
 * oliumbi root mark — notation `arc 3-4,1-2 !tr` · `sqr 1,1` ·
 * `arc 1-2,3-4 !bl`, exported from design.oliumbi. Adaptive inline variant:
 * tile currentColor (under --fg), glyph --bg, fixed Signal square --accent.
 */
export function OliumbiMark({ size = 24 }: { size?: number }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 32 32"
			width={size}
			height={size}
			aria-hidden="true"
			focusable="false"
			className="brand-mark"
			style={{ color: "var(--fg)" }}
		>
			<rect width="32" height="32" rx="4" fill="currentColor" />
			<path
				d="M17 4A11 11 0 0 1 28 15L17 15ZM4 4H8.5V8.5H4ZM4 17A11 11 0 0 0 15 28L15 17Z"
				fill="var(--bg)"
			/>
			<rect x="17" y="17" width="11" height="11" fill="var(--accent)" />
		</svg>
	);
}
