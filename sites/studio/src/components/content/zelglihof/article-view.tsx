import { m } from "@oliumbi/i18n/messages";
import {
	type Article,
	type ArticleInput,
	articleInputFromRecord,
	articleInputSchema,
	newArticleInput,
} from "@oliumbi/zelglihof-data/content/article";
import { formatDate } from "../../../model/dates";
import {
	createArticle,
	deleteArticle,
	getArticle,
	listArticles,
	updateArticle,
} from "../../../server/content/zelglihof/article.functions";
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
import { ArticleImagesRelated } from "./article-image-view";

export function ArticlesView() {
	return (
		<PageCollection<Article, ArticleInput>
			collection="zelglihof.article"
			title={m.studio_section_article()}
			rowKey={(record) => record.id}
			loadPage={(input) => listArticles({ data: input })}
			loadRecord={(id) => getArticle({ data: { id } })}
			remove={(record) => deleteArticle({ data: { id: record.id } })}
			capability={{
				mode: "creatable",
				editor: {
					schema: articleInputSchema,
					initialValues: newArticleInput,
					valuesFromRecord: articleInputFromRecord,
					renderFields: (props) => <ArticleFields {...props} />,
				},
				create: (values) => createArticle({ data: values }),
				update: (record, values) =>
					updateArticle({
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
						site="zelglihof"
						path={`/aktuelles/${record.slug}`}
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
					id: "imageId",
					heading: m.image(),
					render: (record) => (
						<ImageThumbnail site="zelglihof" id={record.imageId} />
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
					<ArticleImagesRelated
						key={`article_image:${record.id}`}
						articleId={record.id}
					/>
				</div>
			)}
		/>
	);
}

function ArticleFields({
	values,
	onChange,
	onPendingChange,
}: EditorFieldsProps<ArticleInput>) {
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
			<ImageField
				onPendingChange={onPendingChange}
				site="zelglihof"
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
