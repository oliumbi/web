import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type Story,
	type StoryInput,
	storyInputSchema,
	storyKeySchema,
} from "@oliumbi/jublawoma-data/content/story";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type StoryDto = components["schemas"]["StoryResponse"];

function storyFromDto(dto: StoryDto): Story {
	return {
		id: dto.id ?? "",
		slug: dto.slug ?? "",
		title: dto.title ?? "",
		description: dto.description ?? "",
		author: dto.author ?? "",
		imageId: nullable(dto.imageId),
		body: dto.body ?? "",
		published: dto.published ?? false,
		publishedOn: nullable(dto.publishedOn),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function storyBody(input: StoryInput) {
	return {
		slug: input.slug,
		title: input.title,
		description: input.description,
		author: input.author,
		imageId: optional(input.imageId),
		body: input.body,
		published: input.published,
		publishedOn: optional(input.publishedOn),
	};
}

export const listStories = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/stories", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, storyFromDto);
	});

export const getStory = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/stories/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return storyFromDto(dto);
	});

export const createStory = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/stories", {
				body: storyBody(data),
			}),
		);
		return storyFromDto(dto);
	});

export const updateStory = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: storyKeySchema,
			values: storyInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/stories/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: storyBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return storyFromDto(dto);
	});

export const deleteStory = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/jublawoma/stories/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
