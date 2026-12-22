import type { ReactNode } from "react";

/*
 * The single Signal-built atmosphere field: one static field of four pools
 * derived from --signal, over ink, with grain and an optional 25% grid
 * (recipe in styles.css). Scenery only — a short display statement and ink
 * chips; controls never sit directly on the field.
 */
const layouts = {
	scenery: "flex min-h-52 items-end p-8 md:min-h-dvh md:p-12",
	cover:
		"flex min-h-[clamp(17rem,32vw,24rem)] items-stretch rounded-md border border-line p-6 md:p-8",
} as const;

export function AtmospherePanel({
	layout = "scenery",
	children,
}: {
	layout?: keyof typeof layouts;
	children?: ReactNode;
}) {
	return (
		<div className={`atmosphere ${layouts[layout]}`}>
			<div className="atmosphere-grid" aria-hidden="true" />
			{children}
		</div>
	);
}
