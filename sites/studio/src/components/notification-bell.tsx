import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getNotificationSummary } from "../server/notifications.functions";
import { NotificationBell } from "./ui/notification-bell";

export function AccountNotificationBell({
	active,
	onClick,
}: {
	active?: boolean;
	onClick: () => void;
}) {
	const summary = useServerFn(getNotificationSummary);
	const query = useQuery({
		queryKey: ["notifications", "summary"],
		queryFn: () => summary(),
		refetchInterval: 60_000,
		refetchOnWindowFocus: true,
	});
	return (
		<NotificationBell
			unread={query.data?.unread ?? 0}
			active={active}
			onClick={onClick}
		/>
	);
}
