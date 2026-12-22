import type { AssetImage } from "@oliumbi/assets";
import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { updateImageAlt } from "../../server/assets.functions";
import { AssetFrame } from "../ui/asset-frame";
import { Button } from "../ui/button";
import { InlineFeedback } from "../ui/inline-feedback";
import { SwitchField } from "../ui/switch";
import { TextField } from "../ui/text-field";

/*
 * One image in the library: preview, inline alt-text editor that saves on
 * blur or Enter, the public-visibility switch and deletion. Saving alt text
 * invalidates every image list (picker included) so content fields see the
 * new description immediately. Cards stretch to the row height so the action
 * footers align across the grid; the status line stays reserved so toggling a
 * message never moves the grid row below it.
 */
export function ImageAssetCard({
	asset,
	site,
	visibilityPending,
	onToggleVisibility,
	onDelete,
}: {
	asset: AssetImage;
	site: SiteId;
	visibilityPending: boolean;
	onToggleVisibility: () => void;
	onDelete: () => void;
}) {
	const cache = useQueryClient();
	const update = useServerFn(updateImageAlt);
	const [alt, setAlt] = useState(asset.alt);
	const [dirty, setDirty] = useState(false);
	const [localError, setLocalError] = useState("");
	useEffect(() => {
		setAlt(asset.alt);
		setDirty(false);
		setLocalError("");
	}, [asset.alt, asset.id]);
	const mutation = useMutation({
		mutationFn: (value: string) =>
			update({ data: { site, kind: "images", id: asset.id, alt: value } }),
		onSuccess: async (updated) => {
			setAlt(updated.alt);
			setDirty(false);
			cache.setQueryData(["image-asset", site, asset.id], updated);
			await cache.invalidateQueries({ queryKey: ["assets", site, "images"] });
		},
	});
	const commit = () => {
		if (!dirty || mutation.isPending) return;
		const trimmed = alt.trim().replace(/\s+/g, " ");
		if (trimmed.length > 300) {
			setLocalError(m.validation_too_long());
			return;
		}
		if (trimmed === asset.alt.trim()) {
			setAlt(asset.alt);
			setDirty(false);
			return;
		}
		mutation.mutate(trimmed);
	};
	const status = localError
		? { tone: "danger" as const, text: localError }
		: mutation.isError
			? { tone: "danger" as const, text: m.studio_image_alt_save_error() }
			: dirty
				? { tone: "muted" as const, text: "" }
				: mutation.isSuccess
					? { tone: "success" as const, text: m.studio_image_alt_saved() }
					: !alt.trim()
						? { tone: "muted" as const, text: m.studio_image_alt_missing() }
						: { tone: "muted" as const, text: "" };
	return (
		<article className="flex h-full flex-col gap-4">
			<AssetFrame
				src={`/api/assets/${encodeURIComponent(asset.id)}?site=${encodeURIComponent(site)}&size=sm`}
			/>
			<div className="grid gap-1">
				<TextField
					name={`alt-${asset.id}`}
					label={m.studio_image_alt_label()}
					value={alt}
					reserveMessage={false}
					disabled={mutation.isPending}
					onChange={(event) => {
						setAlt(event.target.value);
						setDirty(true);
						setLocalError("");
						if (mutation.isError || mutation.isSuccess) mutation.reset();
					}}
					onBlur={commit}
					onKeyDown={(event) => {
						if (event.key === "Enter") {
							event.preventDefault();
							commit();
							event.currentTarget.blur();
						}
					}}
				/>
				<InlineFeedback tone={status.tone} reserve="block">
					{status.text}
				</InlineFeedback>
			</div>
			<SwitchField
				name={`visible-${asset.id}`}
				label={m.studio_image_visible_label()}
				description={m.studio_image_visible_description()}
				checked={asset.visible}
				disabled={visibilityPending}
				onChange={onToggleVisibility}
			/>
			<div className="mt-auto flex justify-end border-t border-line pt-3">
				<Button variant="danger" size="sm" onClick={onDelete}>
					<Trash2 size={16} aria-hidden="true" />
					{m.delete_record()}
				</Button>
			</div>
		</article>
	);
}
