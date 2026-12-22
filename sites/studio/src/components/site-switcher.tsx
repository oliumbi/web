import { ChevronsUpDown } from "lucide-react";
import type { SiteId, StudioSite } from "../model/sites";
import { Brand } from "./ui/brand";
import {
	MenuPanel,
	MenuRadioGroup,
	MenuRadioItem,
	MenuRoot,
	MenuTrigger,
} from "./ui/menu";

export function SiteSwitcher({
	site,
	sites,
	onSelect,
}: {
	site: StudioSite;
	sites: StudioSite[];
	onSelect: (id: SiteId) => void;
}) {
	return (
		<MenuRoot>
			<MenuTrigger>
				<Brand monogram={site.short} name={site.name} detail={site.domain} />
				<ChevronsUpDown
					size={15}
					className="ml-auto shrink-0 text-fg-muted"
					aria-hidden="true"
				/>
			</MenuTrigger>
			<MenuPanel>
				<MenuRadioGroup
					value={site.id}
					onValueChange={(value) => {
						if (typeof value === "string") onSelect(value as SiteId);
					}}
				>
					{sites.map((item) => (
						<MenuRadioItem key={item.id} value={item.id}>
							{item.name}
						</MenuRadioItem>
					))}
				</MenuRadioGroup>
			</MenuPanel>
		</MenuRoot>
	);
}
