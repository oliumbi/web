import { Button } from "@base-ui/react/button";
import { m } from "@oliumbi/i18n/messages";
import { ArrowRight } from "lucide-react";
import type { StudioSectionId } from "../model/navigation";
import { groupSections } from "../model/section-groups";
import type { StudioSite } from "../model/sites";
import { PublicSiteLink } from "./content/public-site-link";
import { TrafficOverview } from "./traffic-view";
import { AtmospherePanel } from "./ui/atmosphere-panel";
import { PageStack } from "./ui/page-header";
import { Body, Kicker, Title } from "./ui/text";

export function SiteOverview({
	site,
	onSelectSection,
}: {
	site: StudioSite;
	onSelectSection: (section: StudioSectionId) => void;
}) {
	const groups = groupSections(
		site.sections.filter((item) => item.id !== "overview"),
	);
	return (
		<PageStack>
			<AtmospherePanel layout="cover">
				<div className="flex w-full flex-col justify-between gap-10">
					<div className="flex flex-wrap items-start justify-between gap-3">
						<p className="ink-chip">{site.domain}</p>
						<div className="rounded-md bg-bg p-1">
							<PublicSiteLink site={site.id} variant="primary" />
						</div>
					</div>
					<h1 className="max-w-[14ch] text-3xl font-semibold leading-[0.95] tracking-display md:text-4xl">
						{m.studio_overview_title({ site: site.name })}
					</h1>
				</div>
			</AtmospherePanel>
			<TrafficOverview site={site.id} />
			<section className="grid gap-5" aria-labelledby="overview-sections">
				<header className="grid gap-2 border-t-2 border-line-strong pt-5">
					<Kicker>{m.studio_overview_directory_kicker()}</Kicker>
					<Title as="h2" size="md">
						<span id="overview-sections">
							{m.studio_overview_directory_title()}
						</span>
					</Title>
					<Body>{m.studio_overview_description()}</Body>
				</header>
				<div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
					{groups.map((group) => (
						<section key={group.group} className="grid content-start">
							<h3 className="border-b border-line pb-2 font-mono text-xs font-medium uppercase tracking-label text-fg-muted">
								{group.label}
							</h3>
							{group.items.map((item) => (
								<div key={item.id} className="grid border-b border-line">
									<Button
										className="group -mx-3 grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-3 py-3 text-left hover:bg-fg hover:text-bg"
										onClick={() => onSelectSection(item.id)}
									>
										<span className="grid gap-0.5">
											<span className="text-base font-semibold tracking-title">
												{item.label()}
											</span>
											<span className="text-sm leading-5 text-fg-muted group-hover:text-bg">
												{item.description()}
											</span>
										</span>
										<ArrowRight
											className="shrink-0 text-fg-muted transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-hover:translate-x-1 group-hover:text-bg"
											size={16}
											aria-hidden="true"
										/>
									</Button>
								</div>
							))}
						</section>
					))}
				</div>
			</section>
		</PageStack>
	);
}
