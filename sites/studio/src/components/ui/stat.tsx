import type { ReactNode } from "react";
import { metaClass } from "./text";

/*
 * A quiet row of base-layer metrics: mono label, large tabular figure and one
 * supporting line. The supporting line keeps its height while empty so rows
 * stay aligned across the grid.
 */
export function StatStrip({ children }: { children: ReactNode }) {
	return (
		<dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-y border-line py-5 md:grid-cols-4">
			{children}
		</dl>
	);
}

export function Stat({
	label,
	value,
	detail,
}: {
	label: string;
	value: ReactNode;
	detail?: ReactNode;
}) {
	return (
		<div className="grid content-start gap-1.5">
			<dt className={`${metaClass} text-fg-muted`}>{label}</dt>
			<dd className="font-mono text-2xl font-medium leading-none tracking-heading text-fg tabular-nums md:text-3xl">
				{value}
			</dd>
			<dd className="min-h-5 text-xs leading-5 text-fg-muted">
				{detail ?? null}
			</dd>
		</div>
	);
}
