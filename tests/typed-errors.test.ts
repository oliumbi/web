import assert from "node:assert/strict";
import test from "node:test";
import {
	AppError,
	deriveErrorCode,
	errorCode,
	isAppError,
	toAppError,
} from "../packages/contracts/src";

/*
 * The typed-error model: no raw Error or ZodError crosses a package boundary,
 * and every failure carries a code callers can branch on.
 */

test("statuses map to stable web error codes", () => {
	assert.equal(deriveErrorCode(401), "unauthorized");
	assert.equal(deriveErrorCode(403), "forbidden");
	assert.equal(deriveErrorCode(404), "not-found");
	assert.equal(deriveErrorCode(409), "conflict");
	assert.equal(deriveErrorCode(429), "unavailable");
	assert.equal(deriveErrorCode(503), "unavailable");
	assert.equal(deriveErrorCode(500), "internal");
	assert.equal(deriveErrorCode(400), "validation");
	assert.equal(deriveErrorCode(422), "validation");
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
