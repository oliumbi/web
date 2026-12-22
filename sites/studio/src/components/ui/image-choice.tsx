import { m } from "@oliumbi/i18n/messages";
import { Check } from "lucide-react";

/*
 * One image in a picker grid. The thumbnail carries the recognition, the
 * canonical alt text (or its missing marker) identifies the image for people
 * who cannot see the preview, and the short id stays a quiet handle.
 */
export function ImageChoice({
	site,
	id,
	alt,
	selected,
	onSelect,
}: {
	site: string;
	id: string;
	alt: string;
	selected: boolean;
	onSelect: () => void;
}) {
	const trimmed = alt.trim();
	return (
		<button
			type="button"
			aria-label={trimmed || id}
			aria-pressed={selected}
			title={trimmed || id}
			onClick={onSelect}
			className="group grid min-w-0 content-start gap-1.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
		>
			<span
				className={[
					"relative block aspect-4/3 overflow-hidden rounded-sm border bg-bg",
					"transition-colors",
					selected
						? "border-fg"
						: "border-line-control group-hover:border-fg-muted",
				].join(" ")}
			>
				<img
					src={`/api/assets/${encodeURIComponent(id)}?site=${encodeURIComponent(site)}&size=sm`}
					alt=""
					loading="lazy"
					className="h-full w-full object-cover"
				/>
				<span
					className="absolute inset-0 bg-transparent transition-colors group-hover:bg-bg/20"
					aria-hidden="true"
				/>
				{selected ? (
					<span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-sm bg-fg text-bg">
						<Check size={14} strokeWidth={2.5} aria-hidden="true" />
					</span>
				) : null}
			</span>
			<span
				className={[
					"line-clamp-2 text-xs leading-4",
					trimmed
						? "text-fg"
						: "font-mono text-2xs uppercase tracking-label text-fg-muted",
				].join(" ")}
			>
				{trimmed || m.studio_image_alt_missing_short()}
			</span>
			<span className="truncate font-mono text-2xs leading-4 text-fg-muted">
				{id.slice(0, 8)}
			</span>
		</button>
	);
}
