import type { SiteId } from "@oliumbi/contracts";

export interface AssetUsageEntry {
	site: SiteId;
	section: string;
	recordId: string | null;
	label: string;
	field: "image" | "gallery" | "document_slot";
}
