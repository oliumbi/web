import { m } from "@oliumbi/i18n/messages";
import { Children, type ReactNode } from "react";
import { metaClass } from "./text";

/*
 * Status callouts follow design.oliumbi: subtler status tint, 2px left rule,
 * geometric glyph (square = error, circle = success), mono label and plain
 * sentence in --fg. The slot reserves 60px — enough for the label and one
 * sentence — and stays invisible while empty, so feedback never moves what is
 * around it. Callers whose messages can wrap further (login failure, form
 * conflict feedback) wrap the Alert in a slot measured for that longest state.
 * `info` is not a status: it is a quiet neutral note with no status hue.
 */

const tones = {
	error: {
		box: "border-l-danger bg-danger-subtle",
		label: "text-danger",
		text: () => m.status_error(),
		glyph: <SquareGlyph />,
	},
	success: {
		box: "border-l-success bg-success-subtle",
		label: "text-success",
		text: () => m.status_success(),
		glyph: <CircleGlyph />,
	},
	info: {
		box: "border-l-line-strong bg-bg-subtle",
		label: "text-fg-muted",
		text: () => m.status_info(),
		glyph: null,
	},
} as const;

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

export function Alert({
	tone = "error",
	className,
	children,
}: {
	tone?: keyof typeof tones;
	className?: string;
	children?: ReactNode;
}) {
	const content = Children.toArray(children);
	const style = tones[tone];
	return (
		<div
			role={tone === "error" ? "alert" : "status"}
			aria-live={tone === "error" ? "assertive" : "polite"}
			className={["min-h-15", className ?? ""].join(" ")}
		>
			{content.length ? (
				<div
					className={`status-reveal flex min-h-15 items-start gap-3 border-l-2 px-3 py-2.5 text-sm ${style.box}`}
				>
					{style.glyph ? (
						<span
							className={`mt-1.5 shrink-0 ${style.label}`}
							aria-hidden="true"
						>
							{style.glyph}
						</span>
					) : null}
					<div className="grid min-w-0 gap-0.5">
						<span className={`${metaClass} ${style.label}`}>
							{style.text()}
						</span>
						<div className="flex flex-wrap items-center gap-2 text-fg">
							{content}
						</div>
					</div>
				</div>
			) : null}
		</div>
	);
}
