import assert from "node:assert/strict";
import test from "node:test";
import {
	createAnalytics,
	normalizedRoute,
	routeIds,
} from "../packages/analytics/src/server";

/*
 * The analytics boundary: the route allowlist and the unknown-route fallback.
 * The client sends a route id, never a URL; anything outside the site's own
 * route tree collapses into "other" so the counter cannot grow arbitrary keys.
 */

test("route ids are collected from the nested route tree", () => {
	const tree = {
		id: "__root__",
		children: {
			"/": { id: "/", children: {} },
			"/products": {
				id: "/products",
				children: { "/products/$productId": { id: "/products/$productId" } },
			},
		},
	};
	assert.deepEqual(routeIds(tree).sort(), [
		"/",
		"/products",
		"/products/$productId",
		"__root__",
	]);
});

test("route ids also follow the generated route tree's array children", () => {
	// `_addFileChildren` stores children as an array, not an id-keyed object.
	const tree = {
		id: "__root__",
		children: [
			{ id: "/" },
			{ id: "/latest/", children: [{ id: "/latest/$slug" }] },
		],
	};
	assert.deepEqual(routeIds(tree).sort(), [
		"/",
		"/latest/",
		"/latest/$slug",
		"__root__",
	]);
});

test("a lazy allowlist is resolved on the first write, not at module load", async (context) => {
	const recorded: { site?: string; route?: string }[] = [];
	context.mock.method(globalThis, "fetch", async (input: unknown) => {
		const request = input as Request;
		recorded.push((await request.json()) as { site?: string; route?: string });
		return new Response(null, { status: 204 });
	});
	let resolved = false;
	const analytics = createAnalytics("zelglihof", () => {
		resolved = true;
		return ["/latest/"];
	});
	assert.equal(resolved, false);
	await analytics.record("/latest/");
	await analytics.record("/not-in-tree");
	assert.deepEqual(recorded, [
		{ site: "zelglihof", route: "/latest/" },
		{ site: "zelglihof", route: "other" },
	]);
	assert.equal(resolved, true);
});

test("a route outside the allowlist is counted as other", () => {
	const allowed = ["/", "/products", "/products/$productId"];
	assert.equal(
		normalizedRoute("/products/$productId", allowed),
		"/products/$productId",
	);
	assert.equal(normalizedRoute("/../../../etc/passwd", allowed), "other");
	assert.equal(normalizedRoute("", allowed), "other");
});

test("the beacon helper swallows a failed write and logs once a minute", async (context) => {
	context.mock.method(globalThis, "fetch", async () => {
		throw new Error("platform is down");
	});
	const analytics = createAnalytics("jublawoma", ["/"]);
	const originalError = console.error;
	const logged: unknown[][] = [];
	console.error = (...args: unknown[]) => {
		logged.push(args);
	};
	try {
		await assert.rejects(analytics.record("/"));
		await analytics.recordBestEffort("/");
		await analytics.recordBestEffort("/");
	} finally {
		console.error = originalError;
	}
	assert.equal(logged.length, 1);
	assert.equal(logged[0][0], "analytics view not recorded");
});
