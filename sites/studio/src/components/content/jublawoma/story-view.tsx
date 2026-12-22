import { m } from "@oliumbi/i18n/messages";
import {
	newStoryInput,
	type Story,
	type StoryInput,
	storyInputFromRecord,
	storyInputSchema,
} from "@oliumbi/jublawoma-data/content/story";
import { formatDate } from "../../../model/dates";
import {
	createStory,
	deleteStory,
	getStory,
	listStories,
	updateStory,
} from "../../../server/content/jublawoma/story.functions";
import { DateField } from "../../ui/date-field";
import { TextField } from "../../ui/text-field";
import type { EditorFieldsProps } from "../content-form";
import { ImageThumbnail } from "../display";
import { ToggleField } from "../editor-controls";
import { ImageField } from "../image-field";
import { MarkdownField } from "../markdown-field";
import { PageCollection } from "../page-collection";
import { PublicSiteLink } from "../public-site-link";
import { SlugField } from "../slug-field";
import { StoryImagesRelated } from "./story-image-view";

export function StoriesView() {
	return (
		<PageCollection<Story, StoryInput>
			collection="jublawoma.story"
			title={m.studio_section_story()}
			rowKey={(record) => record.id}
			loadPage={(input) => listStories({ data: input })}
			loadRecord={(id) => getStory({ data: { id } })}
			remove={(record) => deleteStory({ data: { id: record.id } })}
			capability={{
				mode: "creatable",
				editor: {
					schema: storyInputSchema,
					initialValues: newStoryInput,
					valuesFromRecord: storyInputFromRecord,
					renderFields: (props) => <StoryFields {...props} />,
				},
				create: (values) => createStory({ data: values }),
				update: (record, values) =>
					updateStory({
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
						site="jublawoma"
						path={`/geschichten/${record.slug}`}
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
					id: "author",
					heading: m.author(),
					render: (record) => record.author,
				},
				{
					id: "imageId",
					heading: m.image(),
					render: (record) => (
						<ImageThumbnail site="jublawoma" id={record.imageId} />
					),
				},
				{
					id: "published",
					heading: m.studio_field_published(),
					render: (record) => (record.published ? m.yes() : m.no()),
				},
				{
					id: "publishedOn",
					heading: m.studio_field_published_on(),
					render: (record) => formatDate(record.publishedOn),
				},
			]}
			renderRelated={(record) => (
				<div className="grid gap-6">
					<StoryImagesRelated
						key={`story_image:${record.id}`}
						storyId={record.id}
					/>
				</div>
			)}
		/>
	);
}

function StoryFields({
	values,
	onChange,
	onPendingChange,
}: EditorFieldsProps<StoryInput>) {
	return (
		<>
			<SlugField
				title={values.title}
				slug={values.slug}
				onTitleChange={(value) => onChange("title", value)}
				onSlugChange={(value) => onChange("slug", value)}
			/>
			<TextField
				name="description"
				label={m.description()}
				value={values.description}
				required
				render={<textarea rows={4} />}
				onChange={(event) => onChange("description", event.target.value)}
			/>
			<TextField
				name="author"
				label={m.author()}
				value={values.author}
				required
				onChange={(event) => onChange("author", event.target.value)}
			/>
			<ImageField
				onPendingChange={onPendingChange}
				site="jublawoma"
				value={values.imageId}
				nullable
				onChange={(value) => onChange("imageId", value)}
			/>
			<MarkdownField
				name="body"
				label={m.body()}
				value={values.body}
				required
				onChange={(value) => onChange("body", value)}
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
		</>
	);
}
