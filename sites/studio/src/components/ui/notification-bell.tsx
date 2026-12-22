import { m } from "@oliumbi/i18n/messages";
import { Bell } from "lucide-react";
import { IconButton } from "./button";

/*
 * Top-bar entry to the account inbox. The unread count is neutral inversion
 * at the corner of the 44px icon target; it never uses Signal, which stays
 * reserved for the current view's primary action.
 */
export function NotificationBell({
	unread,
	active,
	onClick,
}: {
	unread: number;
	active?: boolean;
	onClick: () => void;
}) {
	const label =
		unread > 0
			? m.studio_notifications_bell_count({ count: unread })
			: m.studio_notifications();
	return (
		<span className="relative inline-flex">
			<IconButton
				label={label}
				aria-current={active ? "page" : undefined}
				className={active ? "bg-bg-subtle text-fg" : undefined}
				onClick={onClick}
			>
				<Bell size={18} aria-hidden="true" />
			</IconButton>
			{unread > 0 ? (
				<span
					aria-hidden="true"
					className="pointer-events-none absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-sm bg-fg px-1 py-0.5 font-mono text-2xs font-medium leading-none tabular-nums text-bg"
				>
					{unread > 99 ? "99+" : unread}
				</span>
			) : null}
		</span>
	);
}
