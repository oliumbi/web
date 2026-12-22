import assert from "node:assert/strict";
import test from "node:test";
import {
	notificationEventSite,
	notificationEvents,
	siteIds,
} from "../../packages/contracts/src";
import { validatePassword } from "../../sites/studio/src/components/ui/field";
import { isContentSection } from "../../sites/studio/src/model/content-sections";
import {
	notificationDestination,
	notificationEventDefinitions,
} from "../../sites/studio/src/model/notification-events";
import {
	canManageSite,
	isAdministrator,
	STUDIO_ADMIN,
	sitePermission,
	studioRoles,
	visibleSites,
} from "../../sites/studio/src/model/permissions";
import { mayManage } from "../../sites/studio/src/server/roles";

test("Studio's role catalog explains every permission string as a named role", () => {
	const ids = studioRoles.map((role) => role.id);
	assert.equal(new Set(ids).size, ids.length);
	assert.ok(ids.includes(STUDIO_ADMIN));
	for (const site of siteIds) assert.ok(ids.includes(sitePermission(site)));
	for (const role of studioRoles) {
		assert.ok(role.label().length > 0, role.id);
		assert.ok(role.description.length > 0, role.id);
	}
	assert.equal(isAdministrator([STUDIO_ADMIN]), true);
	assert.equal(isAdministrator([sitePermission("zelglihof")]), false);
});

test("the model's site-access rule matches the server authorization rule", () => {
	const cases: Array<[string[], (typeof siteIds)[number] | undefined]> = [
		[[STUDIO_ADMIN], "zelglihof"],
		[[STUDIO_ADMIN], undefined],
		[[sitePermission("zelglihof")], "zelglihof"],
		[[sitePermission("zelglihof")], "unclet"],
		[[sitePermission("zelglihof")], undefined],
		[[sitePermission("zelglihof"), sitePermission("unclet")], undefined],
		[[], "zelglihof"],
		[["zelglihof"], "zelglihof"],
	];
	for (const [permissions, site] of cases) {
		const expected =
			site === undefined
				? isAdministrator(permissions)
				: canManageSite(permissions, site);
		assert.equal(
			mayManage(permissions, site),
			expected,
			`${permissions.join(",")} @ ${site ?? "cross-site"}`,
		);
	}
});

test("visible sites follow the actor's site roles for inbox SQL filtering", () => {
	assert.deepEqual(visibleSites([STUDIO_ADMIN]), [...siteIds]);
	assert.deepEqual(visibleSites([sitePermission("zelglihof")]), ["zelglihof"]);
	assert.deepEqual(
		visibleSites([
			sitePermission("zelglihof"),
			sitePermission("unclet"),
		]).sort(),
		["unclet", "zelglihof"],
	);
	assert.deepEqual(visibleSites([]), []);
});

test("notification events cover the contract catalog and open real workspace records", () => {
	assert.deepEqual(
		notificationEventDefinitions.map((definition) => definition.event).sort(),
		[...notificationEvents].sort(),
	);
	for (const definition of notificationEventDefinitions) {
		assert.equal(definition.site, notificationEventSite(definition.event));
		assert.ok(definition.label().length > 0);
		assert.ok(definition.description.length > 0);
		assert.ok(isContentSection(definition.section), definition.event);
		const destination = notificationDestination(definition.event);
		assert.deepEqual(destination, {
			site: definition.site,
			section: definition.section,
		});
	}
	assert.equal(notificationDestination("unknown.event"), undefined);
});

test("password validation returns one German policy message for weak values", () => {
	assert.equal(validatePassword(""), null);
	assert.equal(validatePassword("StudioDev2026!"), null);
	for (const weak of [
		"short1A",
		"alllowercase1",
		"NOLOWERCASE1",
		"NoNumbersHere",
		`A1${"a".repeat(75)}`,
	]) {
		assert.ok(validatePassword(weak), weak);
		assert.match(validatePassword(weak) ?? "", /10 Zeichen/);
	}
});
