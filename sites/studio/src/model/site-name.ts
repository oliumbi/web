import type { SiteId } from "@oliumbi/contracts";

const siteNames: Record<SiteId, string> = {
	zelglihof: "Zelglihof",
	unclet: "Uncle-T",
	jublawoma: "Jubla WOMA",
	oliumbi: "Oliumbi",
};

export function siteName(site: SiteId): string {
	return siteNames[site];
}
