import { type SiteId, siteSchema } from "@oliumbi/contracts";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "./platform.server";
import { studioAuthorization } from "./studio-authorization";

export interface TrafficDay {
	day: string;
	views: number;
}

export interface TrafficRoute {
	route: string;
	views: number;
}

export interface TrafficSummary {
	total: number;
	days: TrafficDay[];
	routes: TrafficRoute[];
	remaining: { routes: number; views: number } | null;
	today: number;
	last7: number;
	previousTotal: number;
	peak: TrafficDay | null;
}

// Site-scoped: a site role sees its own numbers, studio.admin sees every site.
export const listTraffic = createServerFn({ method: "GET" })
	.middleware([studioAuthorization((data) => (data as { site: SiteId }).site)])
	.validator(z.object({ site: siteSchema }))
	.handler(async ({ data }) => {
		const summary = await dataOf(
			platformForRequest().GET("/api/v1/studio/traffic", {
				params: { query: { site: data.site, days: 30 } },
			}),
		);
		const result: TrafficSummary = {
			total: summary.total ?? 0,
			days: (summary.days ?? []).map((day) => ({
				day: day.day ?? "",
				views: day.views ?? 0,
			})),
			routes: (summary.routes ?? []).map((route) => ({
				route: route.route ?? "",
				views: route.views ?? 0,
			})),
			remaining: summary.remaining
				? {
						routes: summary.remaining.routes ?? 0,
						views: summary.remaining.views ?? 0,
					}
				: null,
			today: summary.today ?? 0,
			last7: summary.last7 ?? 0,
			previousTotal: summary.previousTotal ?? 0,
			peak: summary.peak
				? { day: summary.peak.day ?? "", views: summary.peak.views ?? 0 }
				: null,
		};
		return result;
	});
