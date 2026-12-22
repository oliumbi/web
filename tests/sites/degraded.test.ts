import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const webRoot = path.resolve(import.meta.dirname, "..", "..");

function source(...parts: string[]) {
	return fs.readFileSync(path.join(webRoot, ...parts), "utf8");
}

test("every site error boundary discloses platform degradation", () => {
	for (const site of [
		"jublawoma",
		"unclet",
		"zelglihof",
		"oliumbi",
		"studio",
	]) {
		const errorPage = source(
			"sites",
			site,
			"src",
			"components",
			"page-error.tsx",
		);
		assert.match(
			errorPage,
			/unavailable/,
			`${site} does not detect unavailable`,
		);
		assert.match(
			errorPage,
			/platform_unavailable|Dynamic content is temporarily unavailable/,
			`${site} has no degraded message`,
		);
	}
});

test("legal and privacy routes do not require platform data", () => {
	const routes = [
		["jublawoma", "legal.tsx"],
		["jublawoma", "privacy.tsx"],
		["unclet", "legal.tsx"],
		["unclet", "privacy.tsx"],
		["unclet", "terms.tsx"],
		["zelglihof", "legal.tsx"],
		["zelglihof", "privacy.tsx"],
		["zelglihof", "terms.tsx"],
	] as const;
	for (const [site, file] of routes) {
		const route = source("sites", site, "src", "routes", file);
		assert.match(route, /createFileRoute/, `${site}/${file} is not a route`);
		if (site === "jublawoma" && file === "legal.tsx") {
			// Leadership names are optional legal enrichment, not required data.
			assert.match(route, /getLeadership\(\)\.catch\(\(\) => \[\]\)/);
		} else {
			assert.doesNotMatch(route, /from "\.\.\/(data|server)\//);
		}
	}
});

test("the degraded copy is present in the shared catalog", () => {
	const catalog = JSON.parse(
		source("packages", "i18n", "messages", "de-CH.json"),
	) as Record<string, string>;
	assert.ok(catalog.platform_unavailable_title);
	assert.ok(catalog.platform_unavailable_description);
});
