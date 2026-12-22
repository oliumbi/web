import { type SiteId, siteIds } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { siteName } from "./site-name";

/*
 * Studio's role catalog. Identity stores the permission strings; this module
 * is the single place that explains what each string grants and how the UI
 * names it. An account holds any combination of roles: Administrator covers
 * every site plus Studio administration, a site editorship covers exactly one
 * site's content, media, submissions, newsletter and traffic.
 */

export const STUDIO_ADMIN = "studio.admin";

export function sitePermission(site: SiteId): string {
	return `${site}.manage`;
}

export interface StudioRole {
	id: string;
	kind: "administrator" | "site";
	site?: SiteId;
	label: () => string;
	description: string;
}

// Same order as the site switcher, so roles read in the order people
// already know from the navigation.
const roleSites: readonly SiteId[] = [
	"zelglihof",
	"unclet",
	"jublawoma",
	"oliumbi",
];

export const studioRoles: readonly StudioRole[] = [
	{
		id: STUDIO_ADMIN,
		kind: "administrator",
		label: m.studio_role_administrator,
		description: m.studio_role_administrator_description(),
	},
	...roleSites.map((site) => ({
		id: sitePermission(site),
		kind: "site" as const,
		site,
		label: () => m.studio_role_site_editor({ site: siteName(site) }),
		description: m.studio_role_site_editor_description(),
	})),
];

export function isAdministrator(permissions: readonly string[]): boolean {
	return permissions.includes(STUDIO_ADMIN);
}

export function canManageSite(
	permissions: readonly string[],
	site: SiteId,
): boolean {
	return (
		isAdministrator(permissions) || permissions.includes(sitePermission(site))
	);
}

export function visibleSites(permissions: readonly string[]): SiteId[] {
	return siteIds.filter((site) => canManageSite(permissions, site));
}

export function roleLabel(permission: string): string {
	return (
		studioRoles.find((role) => role.id === permission)?.label() ?? permission
	);
}
