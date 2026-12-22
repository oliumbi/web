import assert from "node:assert/strict";
import test from "node:test";
import { safeLinkHref } from "../../packages/contracts/src/links";
import { passwordSchema } from "../../packages/identity/src/password";

/*
 * Security helpers at the render boundary: link hrefs, the markdown renderer
 * that consumes them, and the password policy. Each test pins the rejection
 * behaviour, not just the happy path - a helper that accepts everything must
 * fail here.
 */

test("safeLinkHref rejects control characters and backslashes inside links", () => {
	for (const href of [
		"/\t/evil.com",
		"/\n/evil.com",
		"\u0000",
		"/\\evil.com",
	]) {
		assert.equal(safeLinkHref(href), undefined, JSON.stringify(href));
	}
	for (const href of [
		"#fragment",
		"/contact",
		"https://example.com/a",
		"mailto:ana@example.com",
	]) {
		assert.equal(safeLinkHref(href), href);
	}
	assert.equal(
		safeLinkHref("data:text/html,<script>alert(1)</script>"),
		undefined,
	);
	assert.equal(safeLinkHref("ftp://example.com/file"), undefined);
});

import { isSameOriginRequest } from "../../packages/contracts/src/origin";

test("same-origin request detection rejects cross-site and unverifiable POSTs", () => {
	const url = "https://studio.example.test/api/session/login";
	assert.equal(
		isSameOriginRequest(
			new Request(url, { headers: { "Sec-Fetch-Site": "same-origin" } }),
		),
		true,
	);
	assert.equal(
		isSameOriginRequest(
			new Request(url, { headers: { "Sec-Fetch-Site": "cross-site" } }),
		),
		false,
	);
	assert.equal(
		isSameOriginRequest(
			new Request(url, {
				headers: { Origin: "https://studio.example.test" },
			}),
		),
		true,
	);
	assert.equal(
		isSameOriginRequest(
			new Request(url, { headers: { Origin: "https://evil.example.test" } }),
		),
		false,
	);
	assert.equal(
		isSameOriginRequest(
			new Request(url, {
				headers: { Referer: "https://studio.example.test/login" },
			}),
		),
		true,
	);
	assert.equal(
		isSameOriginRequest(
			new Request(url, {
				headers: { Referer: "https://evil.example.test/login" },
			}),
		),
		false,
	);
	assert.equal(isSameOriginRequest(new Request(url)), false);
});

test("passwordSchema counts UTF-8 bytes, not characters", () => {
	const bytes = (value: string) => new TextEncoder().encode(value).length;
	// 38 characters, but the multi-byte Ä's take the payload to the byte limit.
	const exact = `Aa1${"Ä".repeat(34)}b`;
	const over = `${exact}c`;
	assert.equal(bytes(exact), 72);
	assert.equal(bytes(over), 73);
	assert.equal(passwordSchema.safeParse(exact).success, true);
	assert.equal(passwordSchema.safeParse(over).success, false);
});

test("passwordSchema requires ten characters and every character class", () => {
	assert.equal(passwordSchema.safeParse("Abcdefgh12").success, true);
	assert.equal(passwordSchema.safeParse("Abcdefg12").success, false);
	for (const missing of ["abcdefghij1", "ABCDEFGHIJ1", "Abcdefghij"]) {
		assert.equal(
			passwordSchema.safeParse(missing).success,
			false,
			`${missing} lacks a required class`,
		);
	}
});
