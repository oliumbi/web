import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Article,
	type ArticleInput,
	articleInputSchema,
	articleKeySchema,
} from "@oliumbi/zelglihof-data/content/article";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type ArticleDto = components["schemas"]["ArticleResponse"];

function articleFromDto(dto: ArticleDto): Article {
	return {
		id: dto.id ?? "",
		slug: dto.slug ?? "",
		title: dto.title ?? "",
		description: dto.description ?? "",
		imageId: nullable(dto.imageId),
		body: dto.body ?? "",
		published: dto.published ?? false,
		publishedOn: nullable(dto.publishedOn),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function articleBody(input: ArticleInput) {
	return {
		slug: input.slug,
		title: input.title,
		description: input.description,
		imageId: optional(input.imageId),
		body: input.body,
		published: input.published,
		publishedOn: optional(input.publishedOn),
	};
}

export const listArticles = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/articles", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, articleFromDto);
	});

export const getArticle = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/articles/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return articleFromDto(dto);
	});

export const createArticle = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/zelglihof/articles", {
				body: articleBody(data),
			}),
		);
		return articleFromDto(dto);
	});

export const updateArticle = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: articleKeySchema,
			values: articleInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/zelglihof/articles/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: articleBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return articleFromDto(dto);
	});

export const deleteArticle = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(articleKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/zelglihof/articles/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
