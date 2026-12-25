import { m } from "@oliumbi/i18n/messages";
import { ImageIcon } from "lucide-react";

export function displayStatus(value: string) {
	const labels: Record<string, () => string> = {
		new: m.studio_status_new,
		"in-progress": m.studio_status_in_progress,
		completed: m.studio_status_completed,
		cancelled: m.studio_status_cancelled,
		draft: m.studio_status_draft,
		queued: m.studio_status_queued,
		sent: m.studio_status_sent,
		failed: m.studio_status_failed,
		pending: m.studio_status_pending,
		active: m.studio_status_active,
		unsubscribed: m.studio_status_unsubscribed,
	};
	return labels[value]?.() ?? value;
}

export function ImageThumbnail({
	site,
	id,
	placeholder = false,
	size = "sm",
}: {
	site: string;
	id: string | null;
	placeholder?: boolean;
	size?: "sm" | "lg";
}) {
	const box = size === "lg" ? "h-20 w-28" : "h-11 w-16";
	if (!id) {
		return placeholder ? (
			<span
				className={`grid ${box} place-items-center rounded-sm border border-dashed border-line-control bg-surface text-fg-muted`}
			>
				<ImageIcon size={size === "lg" ? 22 : 16} aria-hidden="true" />
			</span>
		) : null;
	}
	return (
		<img
			src={`/api/assets/${encodeURIComponent(id)}?site=${encodeURIComponent(site)}&size=xs`}
			alt=""
			loading="lazy"
			className={`block ${box} rounded-sm border border-line object-cover`}
		/>
	);
}
