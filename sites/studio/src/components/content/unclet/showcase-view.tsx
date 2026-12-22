import { m } from "@oliumbi/i18n/messages";
import {
	newShowcaseInput,
	type Showcase,
	type ShowcaseInput,
	showcaseInputFromRecord,
	showcaseInputSchema,
} from "@oliumbi/unclet-data/content/showcase";
import {
	createShowcase,
	deleteShowcase,
	getShowcase,
	listShowcases,
	updateShowcase,
} from "../../../server/content/unclet/showcase.functions";
import { DateField } from "../../ui/date-field";
import { TextField } from "../../ui/text-field";
import type { EditorFieldsProps } from "../content-form";
import { ImageThumbnail } from "../display";
import { NumberField, ToggleField } from "../editor-controls";
import { ImageField } from "../image-field";
import { MarkdownField } from "../markdown-field";
import { PageCollection } from "../page-collection";
import { PublicSiteLink } from "../public-site-link";
import { SlugField } from "../slug-field";
import { ShowcaseImagesRelated } from "./showcase-image-view";

export function ShowcasesView() {
	return (
		<PageCollection<Showcase, ShowcaseInput>
			collection="unclet.showcase"
			title={m.studio_section_showcase()}
			rowKey={(record) => record.id}
			loadPage={(input) => listShowcases({ data: input })}
			loadRecord={(id) => getShowcase({ data: { id } })}
			remove={(record) => deleteShowcase({ data: { id: record.id } })}
			capability={{
				mode: "creatable",
				editor: {
					schema: showcaseInputSchema,
					initialValues: newShowcaseInput,
					valuesFromRecord: showcaseInputFromRecord,
					renderFields: (props) => <ShowcaseFields {...props} />,
				},
				create: (values) => createShowcase({ data: values }),
				update: (record, values) =>
					updateShowcase({
						data: {
							key: { id: record.id },
							values,
							updatedAt: record.updatedAt,
						},
					}),
			}}
			renderSideActions={(record) =>
				record.published ? (
					<PublicSiteLink
						site="unclet"
						path={`/referenzen/${record.slug}`}
						label={m.studio_view_on_website()}
					/>
				) : null
			}
			columns={[
				{
					id: "title",
					heading: m.title(),
					render: (record) => record.title,
				},
				{
					id: "location",
					heading: m.location(),
					render: (record) => record.location,
				},
				{
					id: "guestCount",
					heading: m.studio_field_guest_count(),
					render: (record) => record.guestCount,
				},
				{
					id: "imageId",
					heading: m.image(),
					render: (record) => (
						<ImageThumbnail site="unclet" id={record.imageId} />
					),
				},
				{
					id: "published",
					heading: m.studio_field_published(),
					render: (record) => (record.published ? m.yes() : m.no()),
				},
			]}
			renderRelated={(record) => (
				<div className="grid gap-6">
					<ShowcaseImagesRelated
						key={`showcase_image:${record.id}`}
						showcaseId={record.id}
					/>
				</div>
			)}
		/>
	);
}

function ShowcaseFields({
	values,
	onChange,
	onPendingChange,
}: EditorFieldsProps<ShowcaseInput>) {
	return (
		<>
			<SlugField
				title={values.title}
				slug={values.slug}
				onTitleChange={(value) => onChange("title", value)}
				onSlugChange={(value) => onChange("slug", value)}
			/>
			<TextField
				name="location"
				label={m.location()}
				value={values.location}
				required
				onChange={(event) => onChange("location", event.target.value)}
			/>
			<NumberField
				name="guestCount"
				label={m.studio_field_guest_count()}
				value={values.guestCount}
				min={0}
				step={1}
				required
				onChange={(value) => onChange("guestCount", value ?? Number.NaN)}
			/>
			<ImageField
				onPendingChange={onPendingChange}
				site="unclet"
				value={values.imageId}
				nullable
				onChange={(value) => onChange("imageId", value)}
			/>
			<ToggleField
				name="published"
				label={m.studio_field_published()}
				value={values.published}
				onChange={(value) => onChange("published", value)}
			/>
			<DateField
				name="publishedOn"
				label={m.studio_field_published_on()}
				value={values.publishedOn}
				nullable
				onChange={(value) => onChange("publishedOn", value)}
			/>
			<MarkdownField
				name="body"
				label={m.body()}
				value={values.body ?? ""}
				onChange={(value) => onChange("body", value || null)}
			/>
		</>
	);
}
