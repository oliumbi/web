import assert from "node:assert/strict";
import test from "node:test";
import { AppError } from "../../packages/contracts/src/errors";
import {
	createPlatformClient,
	forwardedClientAddress,
} from "../../packages/platform-client/src";

test("forwards the platform bearer token on server requests", async () => {
	let seenAuthorization: string | null = null;
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		token: () => "opaque-token",
		fetch: async (input) => {
			seenAuthorization = new Headers(
				input instanceof Request ? input.headers : undefined,
			).get("Authorization");
			return Response.json(
				{
					id: "00000000-0000-0000-0000-000000000001",
					name: "Ada",
					permissions: ["studio.admin"],
				},
				{ status: 200 },
			);
		},
	});
	const result = await client.GET("/api/v1/auth/session");
	assert.equal(result.response.status, 200);
	assert.equal(seenAuthorization, "Bearer opaque-token");
});

test("forwards the resolved browser client address to platform", async () => {
	let seenForwardedFor: string | null = null;
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		clientAddress: () => " 203.0.113.7 ",
		fetch: async (input) => {
			seenForwardedFor = new Headers(
				input instanceof Request ? input.headers : undefined,
			).get("X-Forwarded-For");
			return Response.json({ items: [], nextPage: null });
		},
	});
	await client.GET("/api/v1/public/jublawoma/events");
	assert.equal(seenForwardedFor, "203.0.113.7");

	const omitted = createPlatformClient({
		baseUrl: () => "http://platform.test",
		clientAddress: () => "203.0.113.7\r\nInjected: yes",
		fetch: async (input) => {
			seenForwardedFor = new Headers(
				input instanceof Request ? input.headers : undefined,
			).get("X-Forwarded-For");
			return Response.json({ items: [], nextPage: null });
		},
	});
	await omitted.GET("/api/v1/public/jublawoma/events");
	assert.equal(seenForwardedFor, null);
});

test("extracts only the first valid Caddy forwarded address", () => {
	assert.equal(forwardedClientAddress("203.0.113.7, 10.0.0.1"), "203.0.113.7");
	assert.equal(forwardedClientAddress(" 198.51.100.2 "), "198.51.100.2");
	assert.equal(forwardedClientAddress(""), null);
	assert.equal(forwardedClientAddress(null), null);
	assert.equal(forwardedClientAddress("203.0.113.7\r\nX: y"), null);
	assert.equal(forwardedClientAddress("1".repeat(121)), null);
});

test("maps platform error envelopes to typed AppError codes", async () => {
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		fetch: async () =>
			Response.json(
				{
					error: {
						code: "validation.failed",
						message: "Request failed validation",
						requestId: "req-1",
						fields: [{ path: "email", code: "validation.email", params: {} }],
						details: {},
					},
				},
				{ status: 400 },
			),
	});
	await assert.rejects(
		() =>
			client.POST("/api/v1/public/unclet/inquiries", {
				body: {
					submissionId: "00000000-0000-0000-0000-000000000001",
					name: "Ada",
					email: "ada@example.test",
					phone: "1",
					guests: 1,
				},
			}),
		(error: unknown) => {
			assert.ok(error instanceof AppError);
			assert.equal(error.code, "validation");
			assert.equal(error.errorId, "req-1");
			assert.deepEqual(error.fields, [
				{ field: "email", message: "validation.email" },
			]);
			return true;
		},
	);
});

test("maps auth and stale conflicts to stable web error codes", async () => {
	const cases = [
		{ status: 401, code: "auth.unauthorized", expected: "unauthorized" },
		{ status: 403, code: "auth.forbidden", expected: "forbidden" },
		{ status: 404, code: "resource.not_found", expected: "not-found" },
		{ status: 409, code: "conflict.stale", expected: "conflict" },
		{ status: 409, code: "asset.in_use", expected: "conflict" },
		{ status: 429, code: "rate.limited", expected: "rate-limited" },
		{ status: 503, code: "internal.unexpected", expected: "unavailable" },
	] as const;
	for (const item of cases) {
		const client = createPlatformClient({
			baseUrl: () => "http://platform.test",
			fetch: async () =>
				Response.json(
					{
						error: {
							code: item.code,
							message: "failure",
							requestId: "req",
							fields: [],
							details: {},
						},
					},
					{ status: item.status },
				),
		});
		await assert.rejects(
			() => client.GET("/api/v1/auth/session"),
			(error: unknown) =>
				error instanceof AppError && error.code === item.expected,
		);
	}
});

test("validates successful JSON responses against the OpenAPI contract", async () => {
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		fetch: async () => Response.json({ items: [], nextPage: null }),
	});
	const result = await client.GET("/api/v1/public/jublawoma/events");
	assert.equal(result.response.status, 200);
	assert.deepEqual(result.data, { items: [], nextPage: null });

	const invalid = createPlatformClient({
		baseUrl: () => "http://platform.test",
		fetch: async () => Response.json({ items: "not-an-array" }),
	});
	await assert.rejects(
		() => invalid.GET("/api/v1/public/jublawoma/events"),
		(error: unknown) => {
			assert.ok(error instanceof AppError);
			assert.equal(error.code, "internal");
			assert.match(error.detail ?? "", /^response\.validation/);
			return true;
		},
	);
});

test("skips runtime schema validation for non-JSON responses", async () => {
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		fetch: async () =>
			new Response(new Uint8Array([1, 2, 3]), {
				status: 200,
				headers: { "content-type": "image/png" },
			}),
	});
	const result = await client.GET("/api/v1/public/assets/images/{id}", {
		params: { path: { id: "00000000-0000-0000-0000-000000000001" } },
		parseAs: "stream",
	});
	assert.equal(result.response.status, 200);
});

test("transport failures become retryable unavailable errors", async () => {
	const client = createPlatformClient({
		baseUrl: () => "http://platform.test",
		fetch: async () => {
			throw new TypeError("fetch failed");
		},
	});
	await assert.rejects(
		() => client.GET("/api/v1/public/jublawoma/events"),
		(error: unknown) =>
			error instanceof AppError && error.code === "unavailable",
	);
});
