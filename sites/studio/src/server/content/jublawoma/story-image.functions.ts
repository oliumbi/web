import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type StoryImage,
	type StoryImageInput,
	storyImageInputSchema,
	storyImageKeySchema,
} from "@oliumbi/jublawoma-data/content/story-image";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, pagedStringQuery } from "../mapping";

type StoryImageDto = components["schemas"]["StoryImageResponse"];

function storyImageFromDto(dto: StoryImageDto): StoryImage {
	return {
		storyId: dto.storyId ?? "",
		imageId: dto.imageId ?? "",
		description: dto.description ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function storyImageBody(input: StoryImageInput) {
	return {
		storyId: input.storyId,
		imageId: input.imageId,
		description: input.description,
	};
}

export const listStoryImages = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema.extend({ storyId: idSchema }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/story-images", {
				params: {
					query: { ...pagedStringQuery(data), storyId: data.storyId },
				},
			}),
		);
		return mapPage(page, storyImageFromDto);
	});

export const getStoryImage = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyImageKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/jublawoma/story-images/{storyId}/{imageId}",
				{ params: { path: { storyId: data.storyId, imageId: data.imageId } } },
			),
		);
		return storyImageFromDto(dto);
	});

export const createStoryImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyImageInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/story-images", {
				body: storyImageBody(data),
			}),
		);
		return storyImageFromDto(dto);
	});

export const updateStoryImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: storyImageKeySchema,
			values: storyImageInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT(
				"/api/v1/studio/jublawoma/story-images/{storyId}/{imageId}",
				{
					params: {
						path: {
							storyId: data.key.storyId,
							imageId: data.key.imageId,
						},
					},
					body: {
						values: storyImageBody(data.values),
						updatedAt: data.updatedAt,
					},
				},
			),
		);
		return storyImageFromDto(dto);
	});

export const deleteStoryImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(storyImageKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/jublawoma/story-images/{storyId}/{imageId}",
				{ params: { path: { storyId: data.storyId, imageId: data.imageId } } },
			),
		);
	});
