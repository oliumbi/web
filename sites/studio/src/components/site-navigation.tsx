import {
	FileText,
	Home,
	Inbox,
	type LucideIcon,
	Mail,
	ShoppingBasket,
	Users,
} from "lucide-react";
import type { StudioSectionId } from "../model/navigation";
import { groupSections } from "../model/section-groups";
import type { StudioSite } from "../model/sites";
import { Nav, NavItem, NavSection } from "./ui/nav";

const icons: Record<StudioSite["sections"][number]["icon"], LucideIcon> = {
	home: Home,
	inbox: Inbox,
	content: FileText,
	people: Users,
	commerce: ShoppingBasket,
	newsletter: Mail,
};

export function SiteNavigation({
	site,
	section,
	onSelect,
}: {
	site: StudioSite;
	section: StudioSectionId | null;
	onSelect: (section: StudioSectionId) => void;
}) {
	const overview = site.sections.find((item) => item.id === "overview");
	const groups = groupSections(
		site.sections.filter((item) => item.id !== "overview"),
	);
	return (
		<Nav label={site.name}>
			{overview ? (
				<NavItem
					icon={icons[overview.icon]}
					active={overview.id === section}
					onClick={() => onSelect(overview.id)}
				>
					{overview.label()}
				</NavItem>
			) : null}
			{groups.map((group) => (
				<NavSection key={group.group} title={group.label}>
					{group.items.map((item) => (
						<NavItem
							key={item.id}
							icon={icons[item.icon]}
							active={item.id === section}
							onClick={() => onSelect(item.id)}
						>
							{item.label()}
						</NavItem>
					))}
				</NavSection>
			))}
		</Nav>
	);
}
