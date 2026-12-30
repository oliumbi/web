import assert from "node:assert/strict";
import test from "node:test";
import { proxyPublicImage } from "../../packages/assets/src/public-image.server";
import { emailSchema } from "../../packages/contracts/src";
import { timestampSchema } from "../../packages/contracts/src/content-validation";
import { responsiveSrcSet } from "../../packages/ui/src/responsive-image";

test("timestamp validation accepts whole-minute platform timestamps with seconds", () => {
	for (const value of [
		"2026-06-01T07:00:00Z",
		"2026-06-01T07:00:00.000Z",
		"2026-06-01T09:00:00+02:00",
	]) {
		assert.equal(timestampSchema.safeParse(value).success, true, value);
	}
	assert.equal(timestampSchema.safeParse("2026-06-01T07:00Z").success, false);
});

test("email validation normalizes whitespace before validating", () => {
	assert.equal(emailSchema.parse("  USER@EXAMPLE.COM  "), "user@example.com");
	assert.equal(emailSchema.safeParse("invalid").success, false);
});

test("proxied images produce responsive rendition URLs", () => {
	const srcSet = responsiveSrcSet("/api/assets/abc?size=xl&site=zelglihof");
	assert.ok(srcSet?.includes("/api/assets/abc?size=xs&site=zelglihof 320w"));
	assert.ok(srcSet?.includes("size=2xl"));
	assert.equal(responsiveSrcSet("/images/banner.jpg"), undefined);
	assert.ok(
		responsiveSrcSet("//cdn.example.com/images/abc?size=xl")?.startsWith(
			"//cdn.example.com/images/abc?size=xs 320w",
		),
	);
	assert.equal(responsiveSrcSet("images/abc?size=xl"), undefined);
});

test("image proxy validates identifiers before making a request", async (context) => {
	const fetch = context.mock.method(globalThis, "fetch", async () => {
		throw new Error("Unexpected fetch");
	});
	const response = await proxyPublicImage(
		new Request("https://example.test/api/assets/invalid"),
		"invalid",
	);
	assert.equal(response.status, 400);
	assert.equal(fetch.mock.callCount(), 0);
});

test("image proxy forwards cache validation and preserves 304 metadata", async (context) => {
	let headers: Headers | undefined;
	context.mock.method(
		globalThis,
		"fetch",
		async (_url: unknown, init?: RequestInit) => {
			headers = new Headers(init?.headers);
			return new Response(null, {
				status: 304,
				headers: { ETag: '"version"', "Cache-Control": "public, max-age=3600" },
			});
		},
	);
	const response = await proxyPublicImage(
		new Request("https://example.test/api/assets/id", {
			headers: { "If-None-Match": '"version"' },
		}),
		"6c7e6880-5e35-48d7-9a5a-82dfd56e439b",
	);
	assert.equal(headers?.get("If-None-Match"), '"version"');
	assert.equal(response.status, 304);
	assert.equal(response.headers.get("ETag"), '"version"');
	assert.equal(response.headers.get("Cache-Control"), "public, max-age=3600");
});

test("image proxy reports platform outage as 503", async (context) => {
	context.mock.method(globalThis, "fetch", async () => {
		throw new TypeError("fetch failed");
	});
	const response = await proxyPublicImage(
		new Request("https://example.test/api/assets/id"),
		"6c7e6880-5e35-48d7-9a5a-82dfd56e439b",
	);
	assert.equal(response.status, 503);
});
