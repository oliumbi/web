import { platformPublic } from "@oliumbi/platform-client/server";

/*
 * Server-side aggregate counting. The browser sends one route id per resolved
 * navigation; no cookie, identifier or address is stored. Route ids are
 * validated against the site's route tree, so an unknown value collapses into
 * "other" and the platform table cannot be grown with arbitrary keys.
 */

export type AnalyticsSite = "jublawoma" | "unclet" | "zelglihof" | "oliumbi";

export function routeIds(tree: unknown): string[] {
	const ids: string[] = [];
	const visit = (node: unknown) => {
		if (!node || typeof node !== "object") return;
		const record = node as { id?: unknown; children?: unknown };
		if (typeof record.id === "string") ids.push(record.id);
		if (record.children && typeof record.children === "object")
			for (const child of Object.values(record.children)) visit(child);
	};
	visit(tree);
	return ids;
}

export function normalizedRoute(
	route: string,
	allowed: readonly string[],
): string {
	return allowed.includes(route) ? route : "other";
}

const FAILURE_LOG_INTERVAL_MS = 60_000;
let lastFailureLoggedAt = 0;

function logRecordFailure(error: unknown) {
	const now = Date.now();
	if (now - lastFailureLoggedAt < FAILURE_LOG_INTERVAL_MS) return;
	lastFailureLoggedAt = now;
	console.error("analytics view not recorded", error);
}

export type RouteAllowlist = readonly string[] | (() => readonly string[]);

export function createAnalytics(site: AnalyticsSite, allowed: RouteAllowlist) {
	let resolved: readonly string[] | undefined;
	function normalize(route: string) {
		resolved ??= typeof allowed === "function" ? allowed() : allowed;
		return normalizedRoute(route, resolved);
	}
	async function record(route: string): Promise<void> {
		await platformPublic().POST("/api/v1/public/analytics/views", {
			body: { site, route: normalize(route) },
		});
	}
	return {
		record,
		/**
		 * The public beacon is best-effort: a platform outage must not turn a
		 * page view into a browser error, but the failure still belongs in the
		 * server journal (rate-limited).
		 */
		async recordBestEffort(route: string): Promise<void> {
			try {
				await record(route);
			} catch (error) {
				logRecordFailure(error);
			}
		},
	};
}
