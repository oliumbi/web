export interface BarChartPoint {
	key: string;
	title: string;
	value: number;
}

/*
 * Monochrome daily bars on a fixed-height baseline: the peak day carries the
 * one strong ink step, every other day stays in the muted figure tone. The
 * window is fixed by the caller, so the chart never grows with history.
 */
export function BarChart({
	points,
	ariaLabel,
	startLabel,
	middleLabel,
	endLabel,
	formatValue = String,
}: {
	points: BarChartPoint[];
	ariaLabel: string;
	startLabel: string;
	middleLabel: string;
	endLabel: string;
	formatValue?: (value: number) => string;
}) {
	const max = points.reduce(
		(highest, point) => Math.max(highest, point.value),
		0,
	);
	return (
		<figure className="grid gap-3" role="img" aria-label={ariaLabel}>
			<div className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-2">
				<span className="text-right font-mono text-2xs text-fg-muted tabular-nums">
					{formatValue(max)}
				</span>
				<div
					className="flex h-44 items-end gap-0.5 border-b border-line-strong sm:h-56 sm:gap-1"
					aria-hidden="true"
				>
					{points.map((point) => {
						const height =
							max > 0 && point.value > 0
								? Math.max(3, Math.round((point.value / max) * 100))
								: 0;
						const peak = max > 0 && point.value === max;
						return (
							<div
								key={point.key}
								className="flex h-full min-w-0 flex-1 items-end"
								title={point.title}
							>
								<div
									className={["w-full", peak ? "bg-fg" : "bg-fg-muted"].join(
										" ",
									)}
									style={{ height: `${height}%` }}
								/>
							</div>
						);
					})}
				</div>
			</div>
			<div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 font-mono text-2xs text-fg-muted">
				<span aria-hidden="true" />
				<div className="flex justify-between gap-2">
					<span>{startLabel}</span>
					<span>{middleLabel}</span>
					<span>{endLabel}</span>
				</div>
			</div>
		</figure>
	);
}
