import { m } from "@oliumbi/i18n/messages";
import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { useCollection } from "../../hooks/use-collection";
import type {
	CollectionNavigation,
	CollectionSource,
} from "../../model/collection";
import { recordLabel } from "../../model/record-label";
import { DeleteConfirmation } from "../delete-confirmation";
import { Alert } from "../ui/alert";
import { Button } from "../ui/button";
import { DangerZone } from "../ui/danger-zone";
import { EmptyState } from "../ui/empty-state";
import { LoadingState } from "../ui/loading";
import { CollectionList } from "./collection-list";
import type { ContentColumn } from "./collection-table";
import { type ContentEditor, ContentForm } from "./content-form";

// A collection is read-only, editable or creatable (D7). Without an input type
// only the read-only member exists, so read-only collections cannot spell an
// editor or its mutation pair at all.
type AnyCapability<Row, Input> =
	| ReadOnlyCapability<Row>
	| EditableCapability<Row, Input>
	| CreatableCapability<Row, Input>;

export type CollectionCapability<Row, Input> = [Input] extends [never]
	? ReadOnlyCapability<Row>
	: AnyCapability<Row, Input>;

export interface ReadOnlyCapability<Row> {
	mode: "read-only";
	renderDetails?: (record: Row) => ReactNode;
}

// `canEdit` and `renderDetails` travel together: a record the editor refuses
// must still render read-only, so the pair is all-or-nothing.
export interface ReadOnlyFallback<Row> {
	canEdit: (record: Row) => boolean;
	renderDetails: (record: Row) => ReactNode;
}

export interface EditableCapability<Row, Input> {
	mode: "editable";
	editor: ContentEditor<Row, Input>;
	update: (record: Row, values: Input) => Promise<Row>;
	fallback?: ReadOnlyFallback<Row>;
}

export interface CreatableCapability<Row, Input> {
	mode: "creatable";
	editor: ContentEditor<Row, Input>;
	create: (values: Input) => Promise<Row>;
	update: (record: Row, values: Input) => Promise<Row>;
	fallback?: ReadOnlyFallback<Row>;
}

export interface CollectionProps<Row, Input = never>
	extends CollectionSource<Row> {
	title: string;
	columns: readonly ContentColumn<Row>[];
	capability: CollectionCapability<Row, Input>;
	renderActions?: (record: Row) => ReactNode;
	renderSideActions?: (record: Row) => ReactNode;
	renderRelated?: (record: Row) => ReactNode;
	introduction?: ReactNode;
	className?: string;
	searchable?: boolean;
	/* Embedded related collections demote their create action to secondary so
	 * the record editor keeps the view's single Signal action. */
	createVariant?: "primary" | "secondary";
}

/* The adapters own the context around the collection: where the selection
 * lives (URL search or local state) and which heading chrome frames it. The
 * header receives the record state so a workspace can title the actual record
 * instead of repeating the collection list title. */
export interface CollectionHeaderState<Row> {
	creating: boolean;
	record: Row | null;
	label: string | null;
	editable: boolean;
}

export interface CollectionFrame<Row> {
	navigation: CollectionNavigation<Row>;
	search: string;
	onSearchChange: (search: string) => void;
	renderHeader: (
		title: string,
		actions: ReactNode,
		state: CollectionHeaderState<Row>,
	) => ReactNode;
}

export function Collection<Row, Input = never>({
	collection,
	scope,
	rowKey,
	loadPage,
	loadRecord,
	remove,
	canDelete,
	title,
	columns,
	capability,
	renderActions,
	renderSideActions,
	renderRelated,
	introduction,
	className,
	searchable = true,
	createVariant = "primary",
	navigation,
	search,
	onSearchChange,
	renderHeader,
}: CollectionProps<Row, Input> & CollectionFrame<Row>) {
	// The capability collapses to read-only for `Input = never` callers; the
	// component itself works against the full union.
	const capabilitySet: AnyCapability<Row, Input> = capability;
	const create =
		capabilitySet.mode === "creatable" ? capabilitySet.create : undefined;
	const update =
		capabilitySet.mode === "read-only" ? undefined : capabilitySet.update;
	const renderDetails =
		capabilitySet.mode === "read-only"
			? capabilitySet.renderDetails
			: capabilitySet.fallback?.renderDetails;
	const {
		list: query,
		record,
		creating,
		save,
		saveRecord,
		persistRecord,
		conflict,
		reload,
		retryRecord,
		deletion,
		deleting,
		confirmDelete,
		editorVersion,
		inWorkspace,
		loadingRecord,
		recordError,
		recordMissing,
		close,
		open,
		startCreate,
		requestDelete,
		cancelDelete,
	} = useCollection<Row, Input>(
		{ collection, scope, rowKey, loadPage, loadRecord, create, update, remove },
		navigation,
		search,
	);
	const editing = capabilitySet.mode === "read-only" ? null : capabilitySet;
	const editable =
		editing !== null &&
		(creating ||
			(record !== null &&
				(editing.fallback ? editing.fallback.canEdit(record) : true)));
	const label = record ? (recordLabel(record) ?? m.studio_record()) : null;
	const actions =
		!inWorkspace && capabilitySet.mode === "creatable" ? (
			<Button variant={createVariant} onClick={startCreate}>
				<Plus size={16} aria-hidden="true" />
				{m.create()}
			</Button>
		) : null;
	const deleteAction =
		record && remove && (!canDelete || canDelete(record)) ? (
			<Button
				type="button"
				variant="danger"
				disabled={save.isPending}
				onClick={() => requestDelete(record)}
			>
				{m.delete_record()}
			</Button>
		) : null;
	const ready = !loadingRecord && !recordError && !recordMissing;

	return (
		<section className={["grid min-w-0 gap-6", className ?? ""].join(" ")}>
			{renderHeader(title, actions, { creating, record, label, editable })}
			{inWorkspace ? (
				<>
					{loadingRecord ? <LoadingState rows={4} /> : null}
					{recordError ? (
						<Alert>
							<span>{m.studio_record_load_error()}</span>
							<Button size="sm" onClick={retryRecord}>
								{m.retry()}
							</Button>
						</Alert>
					) : null}
					{recordMissing ? (
						<EmptyState
							title={m.studio_record_missing()}
							action={
								<Button variant="secondary" onClick={close}>
									{m.studio_back_to_target({ target: title })}
								</Button>
							}
						/>
					) : null}
					{ready && editable && editing ? (
						<ContentForm
							key={`${record ? rowKey(record) : "new"}:${editorVersion}`}
							editor={editing.editor}
							record={record}
							pending={save.isPending}
							error={save.isError}
							conflict={conflict}
							saved={
								save.isSuccess &&
								record !== null &&
								rowKey(save.data) === rowKey(record)
							}
							sideActions={record ? renderSideActions?.(record) : null}
							dangerActions={deleteAction}
							onSave={saveRecord}
							onPersist={persistRecord}
							onReload={reload}
							onClose={close}
						/>
					) : ready && record ? (
						renderDetails?.(record)
					) : null}
					{ready && record ? (
						<>
							{renderActions?.(record)}
							{renderRelated?.(record)}
							{!editable && deleteAction ? (
								<DangerZone
									title={m.delete_record()}
									description={m.confirm_delete_description()}
									actions={deleteAction}
								/>
							) : null}
						</>
					) : null}
				</>
			) : (
				<CollectionList
					query={query}
					search={search}
					onSearchChange={onSearchChange}
					searchable={searchable}
					creatable={capabilitySet.mode === "creatable"}
					columns={columns}
					rowKey={rowKey}
					onOpen={open}
				>
					{introduction}
				</CollectionList>
			)}
			{deleting && (
				<DeleteConfirmation
					pending={deletion.isPending}
					error={deletion.isError}
					onConfirm={confirmDelete}
					onClose={cancelDelete}
				/>
			)}
		</section>
	);
}
