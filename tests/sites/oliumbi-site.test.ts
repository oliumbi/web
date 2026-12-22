import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

/*
 * Oliumbi is the static root page in design.oliumbi, so these are filesystem
 * checks: the public files a crawler asks for exist, the self-hosted faces and
 * mark are in place, and the router keeps its branded not-found and error
 * boundaries instead of falling back to TanStack's defaults.
 */

const root = path.resolve(import.meta.dirname, "..", "..", "sites", "oliumbi");

test("the root page ships robots and a sitemap", () => {
	const robots = fs.readFileSync(
		path.join(root, "public", "robots.txt"),
		"utf8",
	);
	assert.match(robots, /Sitemap: https:\/\/oliumbi\.ch\/sitemap\.xml/);
	const sitemap = fs.readFileSync(
		path.join(root, "public", "sitemap.xml"),
		"utf8",
	);
	assert.match(sitemap, /<loc>https:\/\/oliumbi\.ch\/<\/loc>/);
});

test("the router keeps the branded status boundaries", () => {
	const router = fs.readFileSync(path.join(root, "src", "router.tsx"), "utf8");
	const rootRoute = fs.readFileSync(
		path.join(root, "src", "routes", "__root.tsx"),
		"utf8",
	);
	assert.match(router, /defaultErrorComponent: PageError/);
	assert.match(rootRoute, /notFoundComponent: NotFound/);
});

test("the root page uses the shared anonymous counter", () => {
	const rootRoute = fs.readFileSync(
		path.join(root, "src", "routes", "__root.tsx"),
		"utf8",
	);
	assert.match(rootRoute, /usePageView/);
	assert.match(rootRoute, /counted anonymously/i);
	assert.ok(
		fs.existsSync(path.join(root, "src", "routes", "api.analytics.view.ts")),
	);
});

test("the root page ships its design assets and both themes", () => {
	const rootRoute = fs.readFileSync(
		path.join(root, "src", "routes", "__root.tsx"),
		"utf8",
	);
	const styles = fs.readFileSync(path.join(root, "src", "styles.css"), "utf8");
	assert.match(rootRoute, /data-theme="dark"/);
	assert.match(rootRoute, /oliumbi-theme/);
	assert.match(rootRoute, /OliumbiMark/);
	assert.match(styles, /\[data-theme="light"\]/);
	assert.match(styles, /oklch\(from var\(--signal\)/);
	for (const font of [
		"sans-geist.woff2",
		"mono-geist.woff2",
		"serif-newsreader.woff2",
		"serif-newsreader-italic.woff2",
	]) {
		assert.ok(
			fs.existsSync(path.join(root, "public", "fonts", font)),
			`missing ${font}`,
		);
	}
	assert.match(
		fs.readFileSync(path.join(root, "public", "favicon.svg"), "utf8"),
		/aria-label="oliumbi"/,
	);
});
