import type { ReactNode } from "react";

export interface RankedListItem {
	key: string;
	rank: ReactNode;
	label: string;
	detail?: ReactNode;
	value: ReactNode;
	/** Share of the highest value, from 0 to 1. */
	share: number;
	muted?: boolean;
}

/*
 * Capped ranking list: mono rank, readable label with an optional route path,
 * a thin proportional bar and the tabular count. The caller decides how many
 * rows to show and folds the rest into one muted bucket row.
 */
export function RankedList({ items }: { items: RankedListItem[] }) {
	return (
		<ol className="grid">
			{items.map((item) => (
				<li
					key={item.key}
					className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-line py-3 last:border-b-0"
				>
					<span className="font-mono text-2xs text-fg-muted tabular-nums">
						{item.rank}
					</span>
					<div className="grid min-w-0 gap-1">
						<span
							className={[
								"truncate text-sm font-medium",
								item.muted ? "text-fg-muted" : "text-fg",
							].join(" ")}
						>
							{item.label}
						</span>
						{item.detail ? (
							<span className="truncate font-mono text-2xs text-fg-muted">
								{item.detail}
							</span>
						) : null}
						<div className="h-1 w-full bg-bg-subtle" aria-hidden="true">
							<div
								className={
									item.muted ? "h-full bg-fg-subtle" : "h-full bg-fg-muted"
								}
								style={{
									width: `${Math.min(100, Math.max(2, Math.round(item.share * 100)))}%`,
								}}
							/>
						</div>
					</div>
					<span className="font-mono text-sm text-fg tabular-nums">
						{item.value}
					</span>
				</li>
			))}
		</ol>
	);
}
