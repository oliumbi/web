import type { AssetDocument } from "@oliumbi/assets";
import { m } from "@oliumbi/i18n/messages";
import type { DocumentSlotKey } from "@oliumbi/jublawoma-data/document-slot";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { formatTimestamp } from "../../model/dates";
import { documentSlotLabel } from "../../model/document-slots";
import {
	assignDocumentSlot,
	listDocumentSlots,
} from "../../server/document-slots.functions";
import { Button } from "../ui/button";
import { InlineFeedback } from "../ui/inline-feedback";
import { LoadingState } from "../ui/loading";
import { Panel } from "../ui/panel";
import {
	SelectItem,
	SelectPanel,
	SelectRoot,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { Meta } from "../ui/text";
import { DocumentUploadDialog } from "./document-upload-dialog";

type Slot = {
	key: DocumentSlotKey;
	document: AssetDocument | null;
	updatedAt: string | null;
};

function DocumentSlotRow({
	slot,
	documents,
}: {
	slot: Slot;
	documents: AssetDocument[];
}) {
	const cache = useQueryClient();
	const assign = useServerFn(assignDocumentSlot);
	const [selected, setSelected] = useState(slot.document?.id ?? "");
	const [uploadOpen, setUploadOpen] = useState(false);
	useEffect(() => {
		setSelected(slot.document?.id ?? "");
	}, [slot.document?.id]);
	const visibleDocuments = documents.filter((document) => document.visible);
	const selectedDocument = visibleDocuments.find(
		(document) => document.id === selected,
	);
	const save = useMutation({
		mutationFn: (documentId: string) =>
			assign({ data: { key: slot.key, documentId } }),
		onSuccess: async () => {
			await cache.invalidateQueries({ queryKey: ["document-slots"] });
		},
	});
	const date = new Date().toISOString().slice(0, 10);
	return (
		<article className="grid gap-4 border-b border-line py-5 last:border-b-0 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] md:items-center md:gap-6">
			<div className="grid min-w-0 gap-1">
				<h3 className="text-sm font-medium text-fg">
					{documentSlotLabel(slot.key)}
				</h3>
				{slot.document ? (
					<a
						className="truncate text-xs text-fg-muted underline decoration-line-control underline-offset-4 hover:decoration-fg"
						href={`/api/assets/${slot.document.id}?site=jublawoma&kind=documents`}
						target="_blank"
						rel="noopener"
					>
						{slot.document.filename}
					</a>
				) : (
					<span className="text-xs text-fg-muted">
						{m.studio_document_slot_empty()}
					</span>
				)}
				{slot.updatedAt ? (
					<Meta>
						{m.studio_document_slot_updated()} {formatTimestamp(slot.updatedAt)}
					</Meta>
				) : null}
			</div>
			<div className="grid gap-2">
				<SelectRoot
					value={selected || null}
					onValueChange={(next) => {
						if (typeof next === "string") {
							setSelected(next);
							save.reset();
						}
					}}
					disabled={save.isPending}
				>
					<SelectTrigger>
						<SelectValue>
							{selectedDocument?.filename ??
								slot.document?.filename ??
								m.studio_document_slot_choose()}
						</SelectValue>
					</SelectTrigger>
					<SelectPanel>
						{visibleDocuments.map((document) => (
							<SelectItem
								key={document.id}
								value={document.id}
								label={document.filename}
							/>
						))}
					</SelectPanel>
				</SelectRoot>
				<InlineFeedback
					tone={save.isError ? "danger" : "success"}
					reserve="block"
				>
					{save.isError
						? m.studio_document_slot_error()
						: save.isSuccess
							? m.studio_document_slot_saved()
							: null}
				</InlineFeedback>
			</div>
			<div className="flex flex-wrap gap-2 md:justify-end">
				<Button
					type="button"
					variant="secondary"
					size="sm"
					disabled={
						!selected || selected === slot.document?.id || save.isPending
					}
					onClick={() => save.mutate(selected)}
				>
					{m.studio_document_slot_assign()}
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					disabled={save.isPending}
					onClick={() => setUploadOpen(true)}
				>
					{m.studio_document_slot_upload()}
				</Button>
			</div>
			{uploadOpen ? (
				<DocumentUploadDialog
					open
					onOpenChange={setUploadOpen}
					site="jublawoma"
					defaultVisible
					initialSlug={`${slot.key}-${date}`}
					onUploaded={async (document) => {
						setSelected(document.id);
						await save.mutateAsync(document.id).catch(() => undefined);
						await cache.invalidateQueries({
							queryKey: ["assets", "jublawoma", "documents"],
						});
					}}
				/>
			) : null}
		</article>
	);
}

export function DocumentSlotsPanel() {
	const list = useServerFn(listDocumentSlots);
	const query = useQuery({
		queryKey: ["document-slots", "jublawoma"],
		queryFn: () => list(),
	});
	return (
		<Panel
			title={m.studio_document_slots_title()}
			description={m.studio_document_slots_description()}
		>
			{query.isPending ? <LoadingState rows={3} /> : null}
			{query.isError ? (
				<InlineFeedback tone="danger" reserve="block">
					{m.error_generic()}
				</InlineFeedback>
			) : null}
			{query.data ? (
				<div className="grid">
					{query.data.slots.map((slot) => (
						<DocumentSlotRow
							key={slot.key}
							slot={slot}
							documents={query.data.documents}
						/>
					))}
				</div>
			) : null}
		</Panel>
	);
}
