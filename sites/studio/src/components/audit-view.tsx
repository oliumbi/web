import { type SiteId, siteIds } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
	auditActionLabel,
	auditEntityLabel,
	auditSummaryLabel,
} from "../model/audit";
import { formatTimestamp } from "../model/dates";
import { listAudit } from "../server/audit.functions";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { FilterChip } from "./ui/filter-chip";
import { ListMeta, ListShell, StaticListRow } from "./ui/list";
import { LoadingState } from "./ui/loading";
import { PageHeader, PageStack } from "./ui/page-header";
import { Body, Title } from "./ui/text";

export function AuditView() {
	const list = useServerFn(listAudit);
	const [site, setSite] = useState<SiteId | "studio" | null>(null);
	const query = useQuery({
		queryKey: ["audit", site],
		queryFn: () => list({ data: { site } }),
	});
	const events = query.data ?? [];
	return (
		<PageStack>
			<PageHeader
				kicker={m.studio_audit_kicker()}
				title={m.studio_audit()}
				description={m.studio_audit_description()}
			/>
			<div className="flex flex-wrap gap-2">
				<FilterChip selected={site === null} onClick={() => setSite(null)}>
					{m.studio_audit_all_sites()}
				</FilterChip>
				<FilterChip
					selected={site === "studio"}
					onClick={() => setSite("studio")}
				>
					{m.studio_scope_studio()}
				</FilterChip>
				{siteIds.map((id) => (
					<FilterChip
						key={id}
						selected={site === id}
						onClick={() => setSite(id)}
					>
						{id}
					</FilterChip>
				))}
			</div>
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : query.isPending ? (
				<LoadingState rows={6} />
			) : events.length === 0 ? (
				<EmptyState title={m.studio_audit_empty()} />
			) : (
				<ListShell>
					{events.map((event) => (
						<StaticListRow
							key={event.id}
							layout="columns"
							leading={
								<span className="text-sm leading-5 text-fg-muted">
									{auditActionLabel(event.action)}
								</span>
							}
							trailing={
								<ListMeta detail={formatTimestamp(event.createdAt)}>
									{event.site ?? "—"}
								</ListMeta>
							}
						>
							<Title as="h2" size="sm">
								{auditEntityLabel(event.entity)}
								{event.entityId ? ` · ${event.entityId.slice(0, 8)}` : null}
							</Title>
							<Body>
								{event.actorName}
								{event.summary
									? ` · ${auditSummaryLabel(event.summary) ?? event.summary}`
									: null}
							</Body>
						</StaticListRow>
					))}
				</ListShell>
			)}
		</PageStack>
	);
}
