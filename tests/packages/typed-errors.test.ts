import assert from "node:assert/strict";
import test from "node:test";
import { deserialize, serialize } from "seroval";
import {
	AppError,
	deriveErrorCode,
	errorCode,
	isAppError,
	isPlatformUnavailable,
	mapErrors,
	toAppError,
} from "../../packages/contracts/src";

/*
 * The typed-error model: no raw Error or ZodError crosses a package boundary,
 * and every failure carries a code callers can branch on.
 */

test("statuses map to stable web error codes", () => {
	assert.equal(deriveErrorCode(401), "unauthorized");
	assert.equal(deriveErrorCode(403), "forbidden");
	assert.equal(deriveErrorCode(404), "not-found");
	assert.equal(deriveErrorCode(409), "conflict");
	assert.equal(deriveErrorCode(429), "rate-limited");
	assert.equal(deriveErrorCode(503), "unavailable");
	assert.equal(deriveErrorCode(500), "internal");
	assert.equal(deriveErrorCode(400), "validation");
	assert.equal(deriveErrorCode(422), "validation");
});

test("platform unavailable is recognized after SSR serialization loses custom error code", () => {
	assert.equal(
		isPlatformUnavailable(new AppError("unavailable", "down")),
		true,
	);
	assert.equal(
		isPlatformUnavailable(new Error("Platform is unavailable")),
		true,
	);
	assert.equal(isPlatformUnavailable(new Error("Other error")), false);
	assert.equal(
		isPlatformUnavailable(new AppError("internal", "Platform is unavailable")),
		false,
	);
});

test("AppError preserves code, request id, detail and field errors", () => {
	const error = new AppError("validation", "Request failed validation", {
		errorId: "req-1",
		detail: "validation.failed",
		fields: [{ field: "email", message: "validation.email" }],
	});
	assert.equal(isAppError(error), true);
	assert.equal(error.code, "validation");
	assert.equal(error.errorId, "req-1");
	assert.equal(error.detail, "validation.failed");
	assert.deepEqual(error.fields, [
		{ field: "email", message: "validation.email" },
	]);
	assert.equal(errorCode(error), "validation");
	assert.equal(errorCode(new Error("boom")), "internal");
});

test("Zod-shaped failures map to validation with field errors", () => {
	const error = toAppError({
		issues: [{ path: ["email"], message: "Invalid email" }],
	});
	assert.ok(error instanceof AppError);
	assert.equal(error.code, "validation");
	assert.deepEqual(error.fields, [
		{ field: "email", message: "Invalid email" },
	]);
});

test("unknown failures map to a safe internal error", () => {
	const error = toAppError(new Error("secret driver detail"));
	assert.ok(error instanceof AppError);
	assert.equal(error.code, "internal");
	assert.equal(error.message, "Unexpected error");
});

test("field errors still win as validation unless the status is more specific", () => {
	assert.equal(deriveErrorCode(200, true), "validation");
	assert.equal(deriveErrorCode(409, true), "conflict");
	assert.equal(deriveErrorCode(429), "rate-limited");
	assert.equal(deriveErrorCode(502), "unavailable");
	assert.equal(deriveErrorCode(504), "unavailable");
	assert.equal(deriveErrorCode(501), "internal");
});

test("AppError survives a Seroval RPC round-trip as a structural error", () => {
	const original = new AppError("unavailable", "Platform is unavailable", {
		errorId: "req-1",
		detail: "internal.unexpected",
		fields: [{ field: "email", message: "validation.email" }],
	});
	const decoded: unknown = deserialize(serialize(original));

	assert.equal(decoded instanceof AppError, false);
	assert.equal(isAppError(decoded), true);
	assert.equal(errorCode(decoded), "unavailable");
	assert.equal((decoded as AppError).message, "Platform is unavailable");
	assert.equal((decoded as AppError).errorId, "req-1");
	assert.equal((decoded as AppError).detail, "internal.unexpected");
	assert.deepEqual((decoded as AppError).fields, [
		{ field: "email", message: "validation.email" },
	]);
});

test("structural error detection rejects plain errors and unknown codes", () => {
	assert.equal(isAppError(new Error("boom")), false);
	assert.equal(
		isAppError(Object.assign(new Error("boom"), { code: "not-a-code" })),
		false,
	);
	assert.equal(isAppError({ code: "unavailable" }), false);
	assert.equal(
		errorCode(Object.assign(new Error("gone"), { code: "not-found" })),
		"not-found",
	);
});

test("validation failures with malformed issues ignore unusable entries", () => {
	const error = toAppError({
		issues: [
			null,
			{ path: ["email", "domain"], message: "Invalid" },
			{ path: "not-an-array", message: "Form level" },
			{ path: ["ignored"] },
		],
	});
	assert.equal(error.code, "validation");
	assert.deepEqual(error.fields, [
		{ field: "email.domain", message: "Invalid" },
		{ field: "", message: "Form level" },
	]);
});

test("mapErrors wraps thrown values and leaves typed errors untouched", async () => {
	assert.equal(await mapErrors(() => 42), 42);
	const typed = new AppError("conflict", "stale");
	await assert.rejects(
		() =>
			mapErrors(() => {
				throw typed;
			}),
		(error: unknown) => error === typed,
	);
	const decoded = deserialize(
		serialize(new AppError("unavailable", "Platform is unavailable")),
	) as unknown;
	await assert.rejects(
		() =>
			mapErrors(() => {
				throw decoded;
			}),
		(error: unknown) =>
			error === decoded &&
			errorCode(error) === "unavailable" &&
			isAppError(error),
	);
});
