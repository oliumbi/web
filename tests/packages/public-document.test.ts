import assert from "node:assert/strict";
import test from "node:test";
import { proxyPublicDocument } from "../../packages/assets/src/public-document.server";

const id = "6c7e6880-5e35-48d7-9a5a-82dfd56e439b";

test("document proxy validates identifiers before making a request", async (context) => {
	const fetch = context.mock.method(globalThis, "fetch", async () => {
		throw new Error("Unexpected fetch");
	});
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join"),
		"invalid",
	);
	assert.equal(response.status, 400);
	assert.equal(fetch.mock.callCount(), 0);
});

test("document proxy forwards cache validation and preserves document headers", async (context) => {
	let requestedUrl: URL | undefined;
	let requestHeaders: Headers | undefined;
	context.mock.method(
		globalThis,
		"fetch",
		async (input: unknown, init?: RequestInit) => {
			requestedUrl = new URL(String(input));
			requestHeaders = new Headers(init?.headers);
			return new Response("pdf-bytes", {
				status: 200,
				headers: {
					"Content-Type": "application/pdf",
					"Content-Disposition": 'inline; filename="form.pdf"',
					"Cache-Control": "public, max-age=3600",
					ETag: '"version"',
					"X-Internal": "must-not-leak",
				},
			});
		},
	);
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join", {
			headers: { "If-None-Match": '"version"' },
		}),
		id,
	);
	assert.equal(requestedUrl?.pathname, `/api/v1/public/assets/documents/${id}`);
	assert.equal(requestHeaders?.get("If-None-Match"), '"version"');
	assert.equal(response.status, 200);
	assert.equal(response.headers.get("Content-Type"), "application/pdf");
	assert.equal(
		response.headers.get("Content-Disposition"),
		'inline; filename="form.pdf"',
	);
	assert.equal(response.headers.get("Cache-Control"), "public, max-age=3600");
	assert.equal(response.headers.get("ETag"), '"version"');
	assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
	assert.equal(response.headers.get("X-Internal"), null);
	assert.equal(await response.text(), "pdf-bytes");
});

test("document proxy preserves 304 responses without a body", async (context) => {
	context.mock.method(
		globalThis,
		"fetch",
		async () =>
			new Response(null, {
				status: 304,
				headers: { ETag: '"version"', "Cache-Control": "public, max-age=3600" },
			}),
	);
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join"),
		id,
	);
	assert.equal(response.status, 304);
	assert.equal(response.body, null);
	assert.equal(response.headers.get("ETag"), '"version"');
	assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
});

test("document proxy forwards platform errors without leaking bodies", async (context) => {
	context.mock.method(
		globalThis,
		"fetch",
		async () =>
			new Response("internal detail", {
				status: 404,
				headers: { "Content-Type": "text/plain" },
			}),
	);
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join"),
		id,
	);
	assert.equal(response.status, 404);
	assert.equal(response.body, null);
	assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
});

test("document proxy preserves a 410 for an assigned hidden document", async (context) => {
	context.mock.method(
		globalThis,
		"fetch",
		async () => new Response(null, { status: 410 }),
	);
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join"),
		id,
	);
	assert.equal(response.status, 410);
});

test("document proxy reports platform outage as 503", async (context) => {
	context.mock.method(globalThis, "fetch", async () => {
		throw new TypeError("fetch failed");
	});
	const response = await proxyPublicDocument(
		new Request("https://example.test/dokumente/join"),
		id,
	);
	assert.equal(response.status, 503);
});
