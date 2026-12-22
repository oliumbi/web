import { m } from "@oliumbi/i18n/messages";
import type { ReactNode } from "react";
import { Kicker } from "./text";

/*
 * Empty state on the base canvas: a quiet mono label, one statement of what
 * is missing and an optional next-step hint or action. No dashed placeholder
 * card: the hairline frame simply holds the space.
 */
export function EmptyState({
	title,
	description,
	action,
}: {
	title?: string;
	description?: ReactNode;
	action?: ReactNode;
}) {
	return (
		<div className="grid min-h-36 content-center gap-2 border-y border-line py-8">
			<Kicker>{m.studio_empty_label()}</Kicker>
			<p className="text-base text-fg">{title ?? m.empty()}</p>
			{description ? (
				<p className="max-w-measure text-sm leading-6 text-fg-muted">
					{description}
				</p>
			) : null}
			{action ? (
				<div className="mt-2 flex flex-wrap gap-2">{action}</div>
			) : null}
		</div>
	);
}
