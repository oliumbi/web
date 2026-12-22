import type { ReactNode } from "react";
import { metaClass } from "./text";

/*
 * Quiet metadata marker. Lifecycle states stay mono uppercase text with no
 * pill and no background; only a real outcome (a failed delivery) takes a
 * status hue, and then it carries its geometric square glyph beside the label.
 */

const tones = {
	neutral: "text-fg-muted",
	success: "text-success",
	danger: "text-danger",
} as const;

export function Badge({
	tone = "neutral",
	className,
	children,
}: {
	tone?: keyof typeof tones;
	className?: string;
	children: ReactNode;
}) {
	return (
		<span
			className={`inline-flex items-center gap-1.5 ${metaClass} ${tones[tone]} ${className ?? ""}`}
		>
			{tone === "danger" ? <SquareGlyph /> : null}
			{tone === "success" ? <CircleGlyph /> : null}
			{children}
		</span>
	);
}

function SquareGlyph() {
	return (
		<svg
			viewBox="0 0 12 12"
			width="8"
			height="8"
			aria-hidden="true"
			focusable="false"
		>
			<rect width="12" height="12" fill="currentColor" />
		</svg>
	);
}

function CircleGlyph() {
	return (
		<svg
			viewBox="0 0 12 12"
			width="8"
			height="8"
			aria-hidden="true"
			focusable="false"
		>
			<circle cx="6" cy="6" r="5.5" fill="currentColor" />
		</svg>
	);
}
