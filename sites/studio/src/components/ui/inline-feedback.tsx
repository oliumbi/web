import { Children, type ReactNode } from "react";

const tones = {
	muted: "text-fg-muted",
	success: "text-success",
	danger: "text-danger",
} as const;

/*
 * Reserved inline feedback for field-adjacent or panel-level status. The
 * height exists while empty so a message never shifts what follows; the glyph
 * is only rendered when there is content, so an empty danger slot never shows
 * a stray square. `line` reserves one 16px line (20px slot), `block` reserves
 * two lines (32px slot) for messages that wrap on narrow screens, and `tall`
 * reserves three lines (48px) for dialog errors.
 */
export function InlineFeedback({
	tone = "muted",
	reserve = "line",
	children,
}: {
	tone?: keyof typeof tones;
	reserve?: "line" | "block" | "tall";
	children?: ReactNode;
}) {
	const content = Children.toArray(children);
	const active = content.length > 0;
	return (
		<p
			role={tone === "danger" ? "alert" : "status"}
			aria-live={tone === "danger" ? "assertive" : "polite"}
			className={[
				"text-xs leading-4",
				reserve === "tall"
					? "min-h-12"
					: reserve === "block"
						? "min-h-8"
						: "min-h-5",
				active ? "status-reveal" : "",
			].join(" ")}
		>
			{active ? (
				<span
					className={[
						tones[tone],
						tone === "danger"
							? "field-error"
							: tone === "success"
								? "field-success"
								: "",
					].join(" ")}
				>
					{content}
				</span>
			) : null}
		</p>
	);
}
