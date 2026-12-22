import { m } from "@oliumbi/i18n/messages";
import {
	newProductInput,
	type Product,
	type ProductInput,
	productInputFromRecord,
	productInputSchema,
} from "@oliumbi/zelglihof-data/content/product";
import { formatTimestamp } from "../../../model/dates";
import {
	archiveProduct,
	createProduct,
	getProduct,
	listProducts,
	updateProduct,
} from "../../../server/content/zelglihof/product.functions";
import { DateField } from "../../ui/date-field";
import { TextField } from "../../ui/text-field";
import { ArchiveAction } from "../archive-action";
import type { EditorFieldsProps } from "../content-form";
import { ImageThumbnail } from "../display";
import { ToggleField } from "../editor-controls";
import { ImageField } from "../image-field";
import { MarkdownField } from "../markdown-field";
import { PageCollection } from "../page-collection";
import { PublicSiteLink } from "../public-site-link";
import { ProductReservationsRelated } from "./product-reservation-view";
import { ProductVariantsRelated } from "./product-variant-view";

export function ProductsView() {
	return (
		<PageCollection<Product, ProductInput>
			collection="zelglihof.product"
			title={m.studio_section_product()}
			rowKey={(record) => record.id}
			loadPage={(input) => listProducts({ data: input })}
			loadRecord={(id) => getProduct({ data: { id } })}
			capability={{
				mode: "creatable",
				editor: {
					schema: productInputSchema,
					initialValues: newProductInput,
					valuesFromRecord: productInputFromRecord,
					renderFields: (props) => <ProductFields {...props} />,
				},
				create: (values) => createProduct({ data: values }),
				update: (record, values) =>
					updateProduct({
						data: {
							key: { id: record.id },
							values,
							updatedAt: record.updatedAt,
						},
					}),
			}}
			columns={[
				{
					id: "name",
					heading: m.name(),
					render: (record) => record.name,
				},
				{
					id: "imageId",
					heading: m.image(),
					render: (record) => (
						<ImageThumbnail site="zelglihof" id={record.imageId} />
					),
				},
				{
					id: "visible",
					heading: m.studio_field_visible(),
					render: (record) => (record.visible ? m.yes() : m.no()),
				},
				{
					id: "reservable",
					heading: m.studio_field_reservable(),
					render: (record) => (record.reservable ? m.yes() : m.no()),
				},
				{
					id: "startsAt",
					heading: m.studio_field_starts_at(),
					render: (record) => formatTimestamp(record.startsAt),
				},
				{
					id: "archivedAt",
					heading: m.studio_archived(),
					render: (record) => formatTimestamp(record.archivedAt),
				},
			]}
			renderSideActions={(record) => (
				<div className="grid gap-2">
					{record.visible && !record.archivedAt ? (
						<PublicSiteLink
							site="zelglihof"
							path={`/produkte/${record.id}`}
							label={m.studio_view_on_website()}
						/>
					) : null}
					<ArchiveAction
						collection="zelglihof.product"
						archivedAt={record.archivedAt}
						archivedBy={record.archivedBy}
						onArchive={() =>
							archiveProduct({
								data: { key: { id: record.id }, updatedAt: record.updatedAt },
							})
						}
					/>
				</div>
			)}
			renderRelated={(record) => (
				<div className="grid gap-6">
					<ProductVariantsRelated
						key={`product_variant:${record.id}`}
						productId={record.id}
					/>
					<ProductReservationsRelated
						key={`product_reservation:${record.id}`}
						productId={record.id}
					/>
				</div>
			)}
		/>
	);
}

function ProductFields({
	values,
	onChange,
	onPendingChange,
}: EditorFieldsProps<ProductInput>) {
	return (
		<>
			<TextField
				name="name"
				label={m.name()}
				value={values.name}
				required
				onChange={(event) => onChange("name", event.target.value)}
			/>
			<TextField
				name="description"
				label={m.description()}
				value={values.description}
				required
				render={<textarea rows={4} />}
				onChange={(event) => onChange("description", event.target.value)}
			/>
			<MarkdownField
				name="body"
				label={m.body()}
				value={values.body}
				required
				onChange={(value) => onChange("body", value)}
			/>
			<ImageField
				onPendingChange={onPendingChange}
				site="zelglihof"
				value={values.imageId}
				nullable
				onChange={(value) => onChange("imageId", value)}
			/>
			<ToggleField
				name="visible"
				label={m.studio_field_visible()}
				value={values.visible}
				onChange={(value) => onChange("visible", value)}
			/>
			<ToggleField
				name="reservable"
				label={m.studio_field_reservable()}
				value={values.reservable}
				onChange={(value) => onChange("reservable", value)}
			/>
			<DateField
				name="startsAt"
				label={m.studio_field_starts_at()}
				value={values.startsAt}
				includeTime
				nullable
				onChange={(value) => onChange("startsAt", value)}
			/>
			<DateField
				name="endsAt"
				label={m.studio_field_ends_at()}
				value={values.endsAt}
				includeTime
				nullable
				onChange={(value) => onChange("endsAt", value)}
			/>
		</>
	);
}
