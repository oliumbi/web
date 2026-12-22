import assert from "node:assert/strict";
import test from "node:test";
import {
	AppError,
	constraintViolation,
	deriveErrorCode,
	errorCode,
	guardRepository,
	isAppError,
	mapErrors,
	recordNotCreatedError,
	recordNotCreatedMessage,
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

test("field errors still win as validation unless the status is more specific", () => {
	assert.equal(deriveErrorCode(200, true), "validation");
	assert.equal(deriveErrorCode(409, true), "conflict");
	assert.equal(deriveErrorCode(429), "unavailable");
	assert.equal(deriveErrorCode(502), "unavailable");
	assert.equal(deriveErrorCode(504), "unavailable");
	assert.equal(deriveErrorCode(501), "internal");
});

test("PostgreSQL constraint violations are read through wrapper causes", () => {
	assert.equal(constraintViolation({ code: "23505" }), "conflict");
	assert.equal(constraintViolation({ code: "23503" }), "not-found");
	assert.equal(
		constraintViolation({ cause: { cause: { code: "23505" } } }),
		"conflict",
	);
	assert.equal(constraintViolation({ cause: { code: "other" } }), null);
	assert.equal(constraintViolation(null), null);
	assert.equal(constraintViolation("driver failure"), null);
	let deep: unknown = { code: "23505" };
	for (let depth = 0; depth < 9; depth += 1) deep = { cause: deep };
	assert.equal(constraintViolation(deep), null);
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

test("constraint failures become typed conflicts and missing records", () => {
	const conflict = toAppError({ cause: { code: "23505" } });
	assert.equal(conflict.code, "conflict");
	assert.equal(toAppError({ code: "23503" }).code, "not-found");
	const existing = new AppError("forbidden", "no access");
	assert.equal(toAppError(existing), existing);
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
	await assert.rejects(
		() =>
			mapErrors(() => {
				throw { code: "23503" };
			}),
		(error: unknown) => error instanceof AppError && error.code === "not-found",
	);
	assert.equal(recordNotCreatedError().message, recordNotCreatedMessage);
});

test("guardRepository wraps driver failures while preserving properties and this", async () => {
	const repository = {
		prefix: "record",
		find(id: string) {
			return `${this.prefix}:${id}`;
		},
		fail() {
			throw { code: "23505" };
		},
		typed() {
			throw new AppError("unauthorized", "sign in");
		},
	};
	const guarded = guardRepository(repository);
	assert.equal(guarded.prefix, "record");
	assert.equal(await guarded.find("1"), "record:1");
	await assert.rejects(
		async () => guarded.fail(),
		(error: unknown) => error instanceof AppError && error.code === "conflict",
	);
	await assert.rejects(
		async () => guarded.typed(),
		(error: unknown) =>
			error instanceof AppError && error.code === "unauthorized",
	);
});
