import assert from "node:assert/strict";
import test from "node:test";
import {
	fetchPublicImageAlts,
	imageAlt,
} from "../../packages/assets/src/public-image.server";

const first = "6c7e6880-5e35-48d7-9a5a-82dfd56e439b";
const second = "11111111-1111-4111-8111-111111111111";

test("image alt text prefers the asset description and falls back to the record title", () => {
	const alts = new Map([
		[first, "  Hof im Morgenlicht  "],
		[second, "   "],
	]);
	assert.equal(imageAlt(alts, first, "Artikel"), "Hof im Morgenlicht");
	assert.equal(imageAlt(alts, second, "Artikel"), "Artikel");
	assert.equal(
		imageAlt(alts, "22222222-2222-4222-8222-222222222222", "Titel"),
		"Titel",
	);
	assert.equal(imageAlt(alts, null, "Titel"), "Titel");
});

test("public image metadata is fetched in bounded batches for valid ids only", async (context) => {
	const requests: URL[] = [];
	context.mock.method(globalThis, "fetch", async (input: unknown) => {
		const url = new URL(String(input));
		requests.push(url);
		const ids = url.searchParams.getAll("ids");
		return Response.json(
			ids.map((id) => ({ id, alt: `Alt ${id.slice(0, 4)}` })),
		);
	});
	const ids = Array.from(
		{ length: 101 },
		(_, index) =>
			`${String(index + 1).padStart(8, "0")}-1111-4111-8111-111111111111`,
	);
	const alts = await fetchPublicImageAlts([
		...ids,
		"not-a-uuid",
		ids[0],
		null,
		undefined,
	]);
	assert.equal(requests.length, 2);
	assert.equal(requests[0]?.pathname, "/api/v1/public/assets/image-meta");
	assert.equal(requests[0]?.searchParams.getAll("ids").length, 100);
	assert.equal(requests[1]?.searchParams.getAll("ids").length, 1);
	assert.equal(alts.size, 101);
	assert.equal(alts.get(ids[0]), `Alt ${ids[0].slice(0, 4)}`);
});

test("public image metadata degrades to an empty map on service or network failure", async (context) => {
	context.mock.method(
		globalThis,
		"fetch",
		async () => new Response(null, { status: 503 }),
	);
	assert.equal((await fetchPublicImageAlts([first])).size, 0);

	context.mock.method(globalThis, "fetch", async () => {
		throw new Error("network down");
	});
	assert.equal((await fetchPublicImageAlts([first])).size, 0);
	assert.equal((await fetchPublicImageAlts([])).size, 0);
});
