import { m } from "@oliumbi/i18n/messages";
import type { ReactNode } from "react";
import { ListMeta, ListRow } from "./list";
import { Title } from "./text";

/*
 * One inbox entry: an unread square marker that is always present (filled or
 * outlined), the stored title and body, and the site and time aligned on the
 * trailing edge. Opening marks the entry read and jumps to its record.
 */
export function NotificationRow({
	unread,
	title,
	body,
	site,
	timestamp,
	onOpen,
}: {
	unread: boolean;
	title: string;
	body: string;
	site: string;
	timestamp: ReactNode;
	onOpen: () => void;
}) {
	return (
		<ListRow
			align="start"
			leading={
				<span
					aria-hidden="true"
					className={[
						"mt-1 block size-2.5 shrink-0 rounded-none border",
						unread ? "border-fg bg-fg" : "border-line-control bg-transparent",
					].join(" ")}
				/>
			}
			trailing={<ListMeta detail={timestamp}>{site}</ListMeta>}
			onClick={onOpen}
			aria-label={`${unread ? `${m.studio_notifications_unread()}: ` : ""}${title}`}
		>
			<Title as="span" size="sm">
				{unread ? title : <span className="font-medium">{title}</span>}
			</Title>
			<span className="line-clamp-2 max-w-measure text-sm leading-6 text-fg-muted">
				{body}
			</span>
		</ListRow>
	);
}
