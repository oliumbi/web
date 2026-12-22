import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useStudioSearch } from "../hooks/use-studio-search";
import { formatTimestamp } from "../model/dates";
import { notificationDestination } from "../model/notification-events";
import { siteName } from "../model/site-name";
import {
	listNotifications,
	markAllNotificationsRead,
	markNotificationRead,
} from "../server/notifications.functions";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { ListShell } from "./ui/list";
import { LoadingState } from "./ui/loading";
import { NotificationRow } from "./ui/notification-row";
import { PageHeader, PageStack } from "./ui/page-header";

export function NotificationsView() {
	const { search, navigate } = useStudioSearch();
	const cache = useQueryClient();
	const list = useServerFn(listNotifications);
	const read = useServerFn(markNotificationRead);
	const readAll = useServerFn(markAllNotificationsRead);
	const query = useQuery({
		queryKey: ["notifications", "list"],
		queryFn: () => list(),
		refetchOnWindowFocus: true,
	});
	const refresh = async () => {
		await Promise.all([
			cache.invalidateQueries({ queryKey: ["notifications", "list"] }),
			cache.invalidateQueries({ queryKey: ["notifications", "summary"] }),
		]);
	};
	const markRead = useMutation({
		mutationFn: (id: string) => read({ data: id }),
		onSuccess: refresh,
	});
	const markAll = useMutation({
		mutationFn: () => readAll(),
		onSuccess: refresh,
	});
	const items = query.data ?? [];
	const unread = items.filter((item) => item.readAt === null).length;

	function open(item: (typeof items)[number]) {
		if (item.readAt === null) markRead.mutate(item.id);
		const destination = notificationDestination(item.event);
		if (!destination) return;
		navigate({
			...search,
			site: destination.site,
			area: "site",
			section: destination.section,
			mode: item.entityId ? "detail" : "list",
			record: item.entityId ?? undefined,
		});
	}

	return (
		<PageStack>
			<PageHeader
				kicker={m.studio_personal_workspace()}
				title={m.studio_notifications()}
				description={m.studio_notifications_description()}
				actions={
					<Button
						variant="secondary"
						disabled={unread === 0 || markAll.isPending}
						onClick={() => markAll.mutate()}
					>
						{markAll.isPending
							? m.saving()
							: m.studio_notifications_mark_all_read()}
					</Button>
				}
			/>
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : query.isPending ? (
				<LoadingState rows={5} />
			) : items.length === 0 ? (
				<EmptyState title={m.studio_notifications_empty()} />
			) : (
				<ListShell>
					{items.map((item) => {
						const site = siteName(item.site as Parameters<typeof siteName>[0]);
						return (
							<NotificationRow
								key={item.id}
								unread={item.readAt === null}
								title={item.title}
								body={item.body}
								site={site}
								timestamp={formatTimestamp(item.createdAt)}
								onOpen={() => open(item)}
							/>
						);
					})}
				</ListShell>
			)}
			{markAll.isError ? (
				<Alert>
					<span>{m.studio_notifications_error()}</span>
					<Button size="sm" onClick={() => markAll.mutate()}>
						{m.retry()}
					</Button>
				</Alert>
			) : null}
		</PageStack>
	);
}
