#!/usr/bin/env node
/*
 * Verify that web's inlined design.oliumbi dark semantic color tokens match the
 * sibling design tokens/tokens.css. Both Studio (dark-only) and Oliumbi inline
 * the token formulas; this catches drift without forcing a shared CSS package.
 *
 * Usage: node scripts/check-design-tokens.mjs
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const designDir = process.env.DESIGN_TOKENS_DIR || path.resolve(ROOT, "..", "design", "tokens");
const designPath = path.join(designDir, "tokens.css");
if (!existsSync(designPath)) {
	console.error(`design tokens not found at ${designPath}; set DESIGN_TOKENS_DIR to the pinned design.oliumbi tokens`);
	process.exit(1);
}
const lockPath = path.join(ROOT, "design.lock.json");
if (!existsSync(lockPath)) {
	console.error(`missing ${lockPath}; pin design.oliumbi version and checksums`);
	process.exit(1);
}
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
const expectedHash = lock.files?.["tokens/tokens.css"];
if (lock.design !== "design.oliumbi" || typeof lock.version !== "string" || typeof expectedHash !== "string") {
	console.error(`${lockPath} must pin design.oliumbi version and tokens/tokens.css sha256`);
	process.exit(1);
}
const designHash = createHash("sha256").update(readFileSync(designPath)).digest("hex");
if (designHash !== expectedHash) {
	console.error(
		`design tokens at ${designPath} do not match pinned design.oliumbi v${lock.version} (expected ${expectedHash.slice(0, 12)}…, got ${designHash.slice(0, 12)}…); update web/design.lock.json when adopting a new design version`,
	);
	process.exit(1);
}

function normalize(value) {
	return value
		.replace(/\/\*[\s\S]*?\*\//g, "")
		.replace(/\s+/g, " ")
		.replace(/\(\s+/g, "(")
		.replace(/\s+\)/g, ")")
		.replace(/(\d+\.\d+)/g, (number) => String(Number(number)))
		.trim();
}

function firstProperties(file) {
	const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
	const map = new Map();
	for (const match of text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
		const name = match[1];
		if (!map.has(name)) map.set(name, normalize(match[2]));
	}
	return map;
}

const design = firstProperties(designPath);
const colorToken =
	/^--(ink|paper|signal|bg|fg|surface|line|accent|inverse|focus|success|warning|danger|info|atmosphere)/;
const targets = [
	["studio", path.join(ROOT, "sites", "studio", "src", "styles.css")],
	["oliumbi", path.join(ROOT, "sites", "oliumbi", "src", "styles.css")],
];
let failures = 0;
for (const [name, file] of targets) {
	if (!existsSync(file)) {
		console.error(`missing ${name} stylesheet: ${file}`);
		failures += 1;
		continue;
	}
	const web = firstProperties(file);
	const common = [...design.keys()].filter((key) => colorToken.test(key) && web.has(key));
	const missingRoots = ["--ink", "--paper", "--signal"].filter((key) => !web.has(key));
	const diffs = common.filter((key) => design.get(key) !== web.get(key));
	if (missingRoots.length || diffs.length) {
		failures += 1;
		console.error(
			`${name}: ${missingRoots.length} missing root token(s), ${diffs.length} drifted color token(s)`,
		);
		for (const key of missingRoots) console.error(`  missing ${key}`);
		for (const key of diffs) console.error(`  ${key}: design=${design.get(key)} web=${web.get(key)}`);
	} else {
		console.log(`ok   ${name}: ${common.length} semantic color tokens match design`);
	}
}
if (failures) process.exit(1);
console.log("Design token parity passed (Studio + Oliumbi dark semantic colors).\n");
