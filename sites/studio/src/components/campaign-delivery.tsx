import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useStudioSearch } from "../hooks/use-studio-search";
import { formatNumber, formatTimestamp } from "../model/dates";
import { getCampaignDelivery } from "../server/newsletter.functions";
import { Button } from "./ui/button";
import { InlineFeedback } from "./ui/inline-feedback";
import { LoadingState } from "./ui/loading";
import { Panel } from "./ui/panel";
import { Stat, StatStrip } from "./ui/stat";
import { Meta } from "./ui/text";

export function CampaignDelivery({ id }: { id: string }) {
	const { search, navigate } = useStudioSearch();
	const get = useServerFn(getCampaignDelivery);
	const query = useQuery({
		queryKey: ["campaign-delivery", id],
		queryFn: () => get({ data: { id } }),
	});
	if (query.isPending) return <LoadingState rows={2} />;
	if (query.isError)
		return (
			<InlineFeedback tone="danger" reserve="block">
				{m.error_generic()}
			</InlineFeedback>
		);
	const delivery = query.data;
	return (
		<Panel
			headingAs="h3"
			title={m.studio_campaign_delivery_title()}
			description={m.studio_campaign_delivery_description()}
		>
			<div className="grid gap-5">
				<StatStrip>
					<Stat
						label={m.studio_campaign_delivery_total()}
						value={formatNumber(delivery.recipientCount)}
					/>
					<Stat
						label={m.studio_campaign_delivery_sent()}
						value={formatNumber(delivery.sent)}
					/>
					<Stat
						label={m.studio_campaign_delivery_pending()}
						value={formatNumber(delivery.pending)}
					/>
					<Stat
						label={m.studio_campaign_delivery_failed()}
						value={formatNumber(delivery.failed)}
					/>
				</StatStrip>
				{delivery.failed > 0 ? (
					<div className="grid gap-3">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Meta>{m.studio_campaign_delivery_failed_title()}</Meta>
							{delivery.canViewMessages ? (
								<Button
									size="sm"
									variant="ghost"
									onClick={() =>
										navigate({
											...search,
											area: "administration",
											section: "messages",
											mode: "list",
											record: undefined,
											correlation: id,
										})
									}
								>
									{m.studio_campaign_delivery_messages()}
								</Button>
							) : null}
						</div>
						<ul className="grid gap-2">
							{delivery.failedMessages.map((message) => (
								<li
									key={message.id}
									className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-line px-3 py-2 text-xs"
								>
									<span className="min-w-0 truncate font-medium text-fg">
										{message.recipient}
									</span>
									<Meta>
										{message.attemptCount} ·{" "}
										{formatTimestamp(message.finishedAt)}
									</Meta>
								</li>
							))}
						</ul>
					</div>
				) : null}
			</div>
		</Panel>
	);
}
