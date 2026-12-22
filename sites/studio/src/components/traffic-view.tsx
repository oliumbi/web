import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { formatDate, formatNumber, formatShortDate } from "../model/dates";
import { routeDisplay } from "../model/traffic";
import { listTraffic } from "../server/traffic.functions";
import { Alert } from "./ui/alert";
import { BarChart } from "./ui/bar-chart";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { LoadingState } from "./ui/loading";
import { Panel } from "./ui/panel";
import { RankedList, type RankedListItem } from "./ui/ranked-list";
import { Stat, StatStrip } from "./ui/stat";
import { Body, Kicker, Title } from "./ui/text";

export function TrafficOverview({ site }: { site: SiteId }) {
	const list = useServerFn(listTraffic);
	const query = useQuery({
		queryKey: ["traffic", site],
		queryFn: () => list({ data: { site } }),
	});
	const summary = query.data;
	const days = summary?.days ?? [];
	const lastDay = days[days.length - 1];
	const peak = summary?.peak ?? null;
	const previousChange =
		summary && summary.previousTotal > 0
			? Math.round(
					((summary.total - summary.previousTotal) / summary.previousTotal) *
						100,
				)
			: null;
	const changeText =
		previousChange === null
			? null
			: `${previousChange > 0 ? "+" : previousChange < 0 ? "−" : ""}${Math.abs(previousChange)} %`;
	const share =
		summary && summary.total > 0
			? Math.round((summary.last7 / summary.total) * 100)
			: 0;
	const topRoutes: RankedListItem[] = (summary?.routes ?? []).map(
		(route, index) => {
			const display = routeDisplay(route.route);
			return {
				key: route.route,
				rank: String(index + 1).padStart(2, "0"),
				label: display.label,
				detail: display.path,
				value: formatNumber(route.views),
				share: summary?.routes[0]?.views
					? route.views / summary.routes[0].views
					: 0,
			};
		},
	);
	if (summary?.remaining) {
		topRoutes.push({
			key: "remaining",
			rank: "…",
			label: m.studio_traffic_more(),
			detail: m.studio_traffic_more_routes({
				count: formatNumber(summary.remaining.routes),
			}),
			value: formatNumber(summary.remaining.views),
			share: summary.routes[0]?.views
				? summary.remaining.views / summary.routes[0].views
				: 0,
			muted: true,
		});
	}
	const middle = days[Math.floor((days.length - 1) / 2)];

	return (
		<section className="grid gap-6" aria-labelledby="traffic-heading">
			<header className="grid gap-2 border-t-2 border-line-strong pt-5">
				<Kicker>{m.studio_traffic_kicker()}</Kicker>
				<Title as="h2" size="md">
					<span id="traffic-heading">{m.studio_traffic()}</span>
				</Title>
				<Body>{m.studio_traffic_description()}</Body>
			</header>
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : null}
			{query.isPending ? <LoadingState rows={3} /> : null}
			{summary && summary.total === 0 ? (
				<EmptyState
					title={m.studio_traffic_empty()}
					description={m.studio_traffic_empty_description()}
				/>
			) : null}
			{summary && summary.total > 0 ? (
				<>
					<StatStrip>
						<Stat
							label={m.studio_traffic_30_days()}
							value={formatNumber(summary.total)}
							detail={
								changeText
									? m.studio_traffic_trend({ change: changeText })
									: undefined
							}
						/>
						<Stat
							label={m.studio_traffic_7_days()}
							value={formatNumber(summary.last7)}
							detail={m.studio_traffic_share({ percent: String(share) })}
						/>
						<Stat
							label={m.studio_traffic_today()}
							value={formatNumber(summary.today)}
							detail={lastDay ? formatDate(lastDay.day) : undefined}
						/>
						<Stat
							label={m.studio_traffic_peak()}
							value={formatNumber(peak?.views ?? 0)}
							detail={peak ? formatDate(peak.day) : undefined}
						/>
					</StatStrip>
					<div className="grid items-start gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-10">
						<Panel
							headingAs="h3"
							title={m.studio_traffic_chart()}
							description={m.studio_traffic_chart_description()}
						>
							<BarChart
								formatValue={formatNumber}
								ariaLabel={m.studio_traffic_chart_aria({
									total: formatNumber(summary.total),
									days: String(days.length),
									peak: formatNumber(peak?.views ?? 0),
									date: formatDate(peak?.day ?? null),
								})}
								startLabel={days[0] ? formatShortDate(days[0].day) : ""}
								middleLabel={middle ? formatShortDate(middle.day) : ""}
								endLabel={lastDay ? formatShortDate(lastDay.day) : ""}
								points={days.map((day) => ({
									key: day.day,
									title: `${formatDate(day.day)}: ${formatNumber(day.views)}`,
									value: day.views,
								}))}
							/>
						</Panel>
						<Panel
							headingAs="h3"
							title={m.studio_traffic_top()}
							description={m.studio_traffic_top_description()}
						>
							<RankedList items={topRoutes} />
						</Panel>
					</div>
				</>
			) : null}
		</section>
	);
}
