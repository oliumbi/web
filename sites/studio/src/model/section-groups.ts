import { m } from "@oliumbi/i18n/messages";
import type { StudioSection, StudioSectionGroup } from "./sites";

/* Navigation order follows the work: public content first, then offer/club
 * and audience work, communication, and finally media. Unknown or missing
 * groups fall back to the media bucket so no section is ever dropped. */
export const SECTION_GROUP_ORDER: readonly StudioSectionGroup[] = [
	"content",
	"offer",
	"club",
	"donations",
	"communication",
	"media",
];

export function sectionGroupLabel(group: StudioSectionGroup): string {
	switch (group) {
		case "content":
			return m.studio_nav_content();
		case "offer":
			return m.studio_nav_offer();
		case "club":
			return m.studio_nav_club();
		case "donations":
			return m.studio_nav_donations();
		case "communication":
			return m.studio_nav_communication();
		case "media":
			return m.studio_nav_media();
	}
}

export interface SectionGroupBucket {
	group: StudioSectionGroup;
	label: string;
	items: StudioSection[];
}

export function groupSections(
	sections: readonly StudioSection[],
): SectionGroupBucket[] {
	const buckets: SectionGroupBucket[] = [];
	for (const group of SECTION_GROUP_ORDER) {
		const items = sections.filter(
			(section) => (section.group ?? "media") === group,
		);
		if (items.length === 0) continue;
		buckets.push({ group, label: sectionGroupLabel(group), items });
	}
	return buckets;
}
