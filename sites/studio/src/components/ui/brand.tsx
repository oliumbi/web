import { PanelsTopLeft } from "lucide-react";

/*
 * studio.oliumbi identity: the workspace mark (notation sqr 1,1-2 · tri 1-2,3-4 !br
 * · sqr 3-4,1 · sqr 3,2, exported from design.oliumbi) and the sans + mono wordmark
 * studio.oliumbi. The mark is adaptive: tile currentColor (parent --fg), glyph --bg,
 * Signal square --accent.
 */
export function StudioMark({ size = 24 }: { size?: number }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 32 32"
			width={size}
			height={size}
			aria-hidden="true"
			focusable="false"
			style={{ color: "var(--fg)" }}
			className="shrink-0"
		>
			<rect width="32" height="32" rx="4" fill="currentColor" />
			<path
				d="M4 4H8.5V15H4ZM4 17 L15 17 L4 28ZM17 4H28V8.5H17ZM17 10.5H21.5V15H17Z"
				fill="var(--bg)"
			/>
			<rect x="17" y="17" width="11" height="11" fill="var(--accent)" />
		</svg>
	);
}

/*
 * Mark + wordmark lockup: mark left, wordmark right, gap ≈ 0.4 × tile, text
 * ≈ 0.625 × tile. `compact` is the 24px tile in the sidebar header; the full
 * lockup is 32px on sign-in and error screens. Pass `onClick` in product chrome
 * so the lockup links back to the start (the current site's overview).
 */
export function StudioBrand({
	compact = false,
	onClick,
}: {
	compact?: boolean;
	onClick?: () => void;
}) {
	const content = (
		<>
			<StudioMark size={compact ? 24 : 32} />
			<span
				className={[
					"inline-flex items-baseline whitespace-nowrap",
					compact ? "text-[0.9375rem]" : "text-xl",
				].join(" ")}
			>
				<span className="font-sans font-semibold tracking-heading text-fg">
					studio
				</span>
				<span className="font-mono text-[0.8em] tracking-title text-fg-muted">
					.oliumbi
				</span>
			</span>
		</>
	);
	const className = [
		"inline-flex items-center rounded-sm",
		compact ? "gap-2.5" : "gap-3",
		onClick ? "enabled:hover:text-fg" : "",
	].join(" ");

	if (onClick) {
		return (
			<button
				type="button"
				className={className}
				aria-label="studio.oliumbi"
				onClick={onClick}
			>
				{content}
			</button>
		);
	}
	return <span className={className}>{content}</span>;
}

/* A quiet workspace identity; site switchers retain their distinguishing initials. */
export function Brand({
	name,
	monogram,
	detail,
}: {
	name: string;
	monogram?: string;
	detail?: string;
}) {
	return (
		<div className="flex min-w-0 items-center gap-3">
			<span className="grid size-8 shrink-0 place-items-center rounded-sm bg-fg font-mono text-xs font-semibold text-bg">
				{monogram ?? (
					<PanelsTopLeft size={16} strokeWidth={2} aria-hidden="true" />
				)}
			</span>
			<span className="grid min-w-0 leading-tight">
				<span className="truncate text-sm font-semibold tracking-title text-fg">
					{name}
				</span>
				{detail ? (
					<span className="mt-0.5 truncate font-mono text-2xs text-fg-muted">
						{detail}
					</span>
				) : null}
			</span>
		</div>
	);
}
