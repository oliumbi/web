import type { AssetDocument } from "@oliumbi/assets";
import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { FileText, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { SwitchField } from "../ui/switch";
import { Meta } from "../ui/text";

export function DocumentAssetCard({
	asset,
	site,
	visibilityPending,
	onToggleVisibility,
	onDelete,
}: {
	asset: AssetDocument;
	site: SiteId;
	visibilityPending: boolean;
	onToggleVisibility: () => void;
	onDelete: () => void;
}) {
	return (
		<article className="grid gap-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-6">
			<div className="grid min-w-0 gap-1">
				<a
					className="inline-flex min-h-11 items-center gap-2 break-all text-sm font-medium text-fg underline decoration-line-control underline-offset-4 hover:decoration-fg"
					href={`/api/assets/${asset.id}?site=${site}&kind=documents`}
					target="_blank"
					rel="noopener"
				>
					<FileText size={16} className="shrink-0" aria-hidden="true" />
					{asset.filename}
				</a>
				<Meta>
					{asset.slug} · {Math.max(1, Math.round(asset.bytes / 1024))} KB
				</Meta>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-4 sm:contents">
				<SwitchField
					compact
					name={`document-visible-${asset.id}`}
					label={m.studio_image_visible_label()}
					checked={asset.visible}
					disabled={visibilityPending}
					onChange={onToggleVisibility}
				/>
				<Button variant="danger" size="sm" onClick={onDelete}>
					<Trash2 size={16} aria-hidden="true" />
					{m.delete_record()}
				</Button>
			</div>
		</article>
	);
}
