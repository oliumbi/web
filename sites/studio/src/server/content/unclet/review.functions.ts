import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Review,
	type ReviewInput,
	reviewInputSchema,
	reviewKeySchema,
} from "@oliumbi/unclet-data/content/review";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, pagedStringQuery } from "../mapping";

type ReviewDto = components["schemas"]["ReviewResponse"];

function reviewFromDto(dto: ReviewDto): Review {
	return {
		id: dto.id ?? "",
		stars: dto.stars ?? 0,
		name: dto.name ?? "",
		description: dto.description ?? "",
		visible: dto.visible ?? false,
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function reviewBody(input: ReviewInput) {
	return {
		stars: input.stars,
		name: input.name,
		description: input.description,
		visible: input.visible,
	};
}

export const listReviews = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/reviews", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, reviewFromDto);
	});

export const getReview = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(reviewKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/reviews/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return reviewFromDto(dto);
	});

export const createReview = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(reviewInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/unclet/reviews", {
				body: reviewBody(data),
			}),
		);
		return reviewFromDto(dto);
	});

export const updateReview = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(
		z.strictObject({
			key: reviewKeySchema,
			values: reviewInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/unclet/reviews/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: reviewBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return reviewFromDto(dto);
	});

export const deleteReview = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(reviewKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/unclet/reviews/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
