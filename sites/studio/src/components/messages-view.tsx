import { limits } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useStudioSearch } from "../hooks/use-studio-search";
import type { MessageFilter } from "../model/messages";
import { listMessages } from "../server/messages.functions";
import { MessageDetail } from "./messages/message-detail";
import { MessageFilters } from "./messages/message-filters";
import { MessageList } from "./messages/message-list";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { LoadingState } from "./ui/loading";
import { PageHeader, PageStack } from "./ui/page-header";

export function MessagesView() {
	const { search, navigate } = useStudioSearch();
	const selected = search.mode === "detail" ? (search.record ?? null) : null;
	const list = useServerFn(listMessages);
	const [filter, setFilter] = useState<MessageFilter>("all");
	const query = useInfiniteQuery({
		queryKey: ["messages", filter, search.correlation],
		enabled: !selected,
		initialPageParam: 0,
		queryFn: ({ pageParam }) =>
			list({
				data: {
					page: pageParam,
					size: limits.page,
					search: "",
					filter,
					correlationId: search.correlation,
				},
			}),
		getNextPageParam: (page) => page.nextPage,
	});
	if (selected) {
		return (
			<MessageDetail
				key={selected}
				id={selected}
				onClose={() => navigate({ ...search, mode: "list", record: undefined })}
			/>
		);
	}

	const messages = query.data?.pages.flatMap((page) => page.items) ?? [];
	return (
		<PageStack>
			<PageHeader
				kicker={m.studio_messages_kicker()}
				title={m.studio_messages()}
			/>
			<MessageFilters filter={filter} onChange={setFilter} />
			{search.correlation ? (
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-line px-3 py-2">
					<span className="text-xs text-fg-muted">
						{m.studio_messages_campaign_filter()}
					</span>
					<Button
						size="sm"
						variant="ghost"
						onClick={() => navigate({ ...search, correlation: undefined })}
					>
						{m.studio_messages_campaign_clear()}
					</Button>
				</div>
			) : null}
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : query.isPending ? (
				<LoadingState rows={5} />
			) : messages.length ? (
				<MessageList
					messages={messages}
					onOpen={(id) => navigate({ ...search, mode: "detail", record: id })}
				/>
			) : (
				<EmptyState title={m.studio_messages_empty()} />
			)}
			{query.hasNextPage ? (
				<Button
					variant="secondary"
					className="w-fit"
					disabled={query.isFetchingNextPage}
					onClick={() => void query.fetchNextPage()}
				>
					{query.isFetchingNextPage ? m.loading() : m.load_more()}
				</Button>
			) : null}
		</PageStack>
	);
}
