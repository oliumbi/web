import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type ArticleImage,
	type ArticleImageInput,
	articleImageInputSchema,
	articleImageKeySchema,
} from "@oliumbi/zelglihof-data/content/article-image";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, pagedStringQuery } from "../mapping";

type ArticleImageDto = components["schemas"]["ArticleImageResponse"];

function articleImageFromDto(dto: ArticleImageDto): ArticleImage {
	return {
		articleId: dto.articleId ?? "",
		imageId: dto.imageId ?? "",
		description: dto.description ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function articleImageBody(input: ArticleImageInput) {
	return {
		articleId: input.articleId,
		imageId: input.imageId,
		description: input.description,
	};
}

export const listArticleImages = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema.extend({ articleId: idSchema }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/article-images", {
				params: {
					query: { ...pagedStringQuery(data), articleId: data.articleId },
				},
			}),
		);
		return mapPage(page, articleImageFromDto);
	});

export const getArticleImage = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleImageKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/zelglihof/article-images/{articleId}/{imageId}",
				{
					params: {
						path: { articleId: data.articleId, imageId: data.imageId },
					},
				},
			),
		);
		return articleImageFromDto(dto);
	});

export const createArticleImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleImageInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/zelglihof/article-images", {
				body: articleImageBody(data),
			}),
		);
		return articleImageFromDto(dto);
	});

export const updateArticleImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: articleImageKeySchema,
			values: articleImageInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT(
				"/api/v1/studio/zelglihof/article-images/{articleId}/{imageId}",
				{
					params: {
						path: {
							articleId: data.key.articleId,
							imageId: data.key.imageId,
						},
					},
					body: {
						values: articleImageBody(data.values),
						updatedAt: data.updatedAt,
					},
				},
			),
		);
		return articleImageFromDto(dto);
	});

export const deleteArticleImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleImageKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/zelglihof/article-images/{articleId}/{imageId}",
				{
					params: {
						path: { articleId: data.articleId, imageId: data.imageId },
					},
				},
			),
		);
	});
