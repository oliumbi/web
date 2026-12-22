import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type ShowcaseImage,
	type ShowcaseImageInput,
	showcaseImageInputSchema,
	showcaseImageKeySchema,
} from "@oliumbi/unclet-data/content/showcase-image";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, pagedStringQuery } from "../mapping";

type ShowcaseImageDto = components["schemas"]["ShowcaseImageResponse"];

function showcaseImageFromDto(dto: ShowcaseImageDto): ShowcaseImage {
	return {
		showcaseId: dto.showcaseId ?? "",
		imageId: dto.imageId ?? "",
		description: dto.description ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function showcaseImageBody(input: ShowcaseImageInput) {
	return {
		showcaseId: input.showcaseId,
		imageId: input.imageId,
		description: input.description,
	};
}

export const listShowcaseImages = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(pageSchema.extend({ showcaseId: idSchema }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/showcase-images", {
				params: {
					query: { ...pagedStringQuery(data), showcaseId: data.showcaseId },
				},
			}),
		);
		return mapPage(page, showcaseImageFromDto);
	});

export const getShowcaseImage = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseImageKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/unclet/showcase-images/{showcaseId}/{imageId}",
				{
					params: {
						path: {
							showcaseId: data.showcaseId,
							imageId: data.imageId,
						},
					},
				},
			),
		);
		return showcaseImageFromDto(dto);
	});

export const createShowcaseImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseImageInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/unclet/showcase-images", {
				body: showcaseImageBody(data),
			}),
		);
		return showcaseImageFromDto(dto);
	});

export const updateShowcaseImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(
		z.strictObject({
			key: showcaseImageKeySchema,
			values: showcaseImageInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT(
				"/api/v1/studio/unclet/showcase-images/{showcaseId}/{imageId}",
				{
					params: {
						path: {
							showcaseId: data.key.showcaseId,
							imageId: data.key.imageId,
						},
					},
					body: {
						values: showcaseImageBody(data.values),
						updatedAt: data.updatedAt,
					},
				},
			),
		);
		return showcaseImageFromDto(dto);
	});

export const deleteShowcaseImage = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseImageKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/unclet/showcase-images/{showcaseId}/{imageId}",
				{
					params: {
						path: {
							showcaseId: data.showcaseId,
							imageId: data.imageId,
						},
					},
				},
			),
		);
	});
