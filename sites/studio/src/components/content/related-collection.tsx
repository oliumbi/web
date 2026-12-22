import { m } from "@oliumbi/i18n/messages";
import { useState } from "react";
import type { CollectionSelection } from "../../model/collection";
import { RecordHeader } from "../ui/record-header";
import { Title } from "../ui/text";
import { Collection, type CollectionProps } from "./collection";

// The related page type: an inline panel inside a detail page, with its own
// local selection state and a subheading instead of the page header. Editable
// related forms keep Cancel in the form rail (with its discard confirmation);
// read-only related details get the record header's back control.
export function RelatedCollection<Row, Input = never>(
	props: CollectionProps<Row, Input>,
) {
	const [search, setSearch] = useState("");
	const [selection, setSelection] = useState<CollectionSelection<Row>>({
		mode: "list",
	});
	return (
		<Collection
			{...props}
			key={selection.mode === "detail" ? selection.id : selection.mode}
			search={search}
			onSearchChange={setSearch}
			searchable={props.searchable ?? false}
			createVariant="secondary"
			navigation={{
				selection,
				showList: () => setSelection({ mode: "list" }),
				showCreate: () => setSelection({ mode: "create" }),
				showRecord: (record) =>
					setSelection({
						mode: "detail",
						id: props.rowKey(record),
						record: props.loadRecord ? undefined : record,
					}),
			}}
			className="border-t-2 border-line-strong pt-5"
			renderHeader={(title, actions, state) => {
				if (state.creating || state.record) {
					return (
						<RecordHeader
							breadcrumb={false}
							backLabel={m.studio_back_to_target({ target: title })}
							onBack={
								state.editable
									? undefined
									: () => setSelection({ mode: "list" })
							}
							kicker={title}
							title={
								state.creating
									? m.studio_new_record()
									: (state.label ?? m.studio_record())
							}
						/>
					);
				}
				return (
					<header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
						<Title as="h3" size="sm">
							{title}
						</Title>
						<div className="flex flex-wrap gap-2">{actions}</div>
					</header>
				);
			}}
		/>
	);
}
