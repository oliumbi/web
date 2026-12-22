import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useStudioSearch } from "../../hooks/use-studio-search";
import type { AssetUsageEntry } from "../../model/asset-usage";
import { documentSlotLabel } from "../../model/document-slots";
import type { StudioSectionId } from "../../model/navigation";
import { getAssetUsage } from "../../server/assets.functions";
import { Button } from "../ui/button";
import { ConfirmDialog } from "../ui/dialog";
import { InlineFeedback } from "../ui/inline-feedback";

function usageField(entry: AssetUsageEntry) {
	if (entry.field === "gallery") return m.studio_asset_usage_gallery();
	if (entry.field === "document_slot")
		return m.studio_asset_usage_document_slot();
	return m.studio_asset_usage_image();
}

export function AssetDeleteDialog({
	site,
	kind,
	id,
	pending,
	error,
	onConfirm,
	onClose,
}: {
	site: SiteId;
	kind: "images" | "documents";
	id: string;
	pending: boolean;
	error: boolean;
	onConfirm: () => void;
	onClose: () => void;
}) {
	const getUsage = useServerFn(getAssetUsage);
	const { search, navigate } = useStudioSearch();
	const usage = useQuery({
		queryKey: ["asset-usage", site, kind, id],
		queryFn: () => getUsage({ data: { site, kind, id } }),
	});
	const entries = usage.data ?? [];
	const inUse = entries.length > 0;
	const openEntry = (entry: AssetUsageEntry) => {
		if (!entry.recordId || entry.section === "documents") return;
		navigate({
			...search,
			site: entry.site,
			area: "site",
			section: entry.section as StudioSectionId,
			mode: "detail",
			record: entry.recordId,
		});
	};
	return (
		<ConfirmDialog
			open
			onOpenChange={(open) => {
				if (!open && !pending) onClose();
			}}
			title={inUse ? m.studio_asset_in_use_title() : m.confirm_delete()}
			description={
				usage.isPending ? (
					m.loading()
				) : usage.isError ? (
					m.error_generic()
				) : inUse ? (
					<span className="grid gap-3">
						<span>{m.studio_asset_in_use_description()}</span>
						<span className="grid gap-2">
							{entries.map((entry, index) => (
								<span
									key={`${entry.section}:${entry.recordId ?? entry.label}:${index}`}
									className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-line px-3 py-2"
								>
									<span className="grid min-w-0 gap-0.5">
										<span className="truncate text-sm font-medium text-fg">
											{entry.field === "document_slot"
												? documentSlotLabel(entry.label)
												: entry.label}
										</span>
										<span className="font-mono text-2xs uppercase tracking-label text-fg-muted">
											{usageField(entry)}
										</span>
									</span>
									{entry.recordId && entry.section !== "documents" ? (
										<Button
											type="button"
											size="sm"
											variant="ghost"
											onClick={() => openEntry(entry)}
										>
											{m.studio_asset_usage_open()}
										</Button>
									) : null}
								</span>
							))}
						</span>
					</span>
				) : (
					m.confirm_delete_description()
				)
			}
			feedback={
				<InlineFeedback tone="danger" reserve="block">
					{error ? m.error_generic() : null}
				</InlineFeedback>
			}
			actions={
				<>
					<Button onClick={onClose} disabled={pending}>
						{inUse ? m.close() : m.cancel()}
					</Button>
					{!inUse ? (
						<Button
							variant="danger"
							onClick={onConfirm}
							disabled={pending || usage.isPending || usage.isError}
						>
							{pending ? m.loading() : m.delete_record()}
						</Button>
					) : null}
				</>
			}
		/>
	);
}
