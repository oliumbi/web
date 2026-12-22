import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type Promotion,
	type PromotionInput,
	promotionInputSchema,
	promotionKeySchema,
} from "@oliumbi/jublawoma-data/content/promotion";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type PromotionDto = components["schemas"]["PromotionResponse"];

function promotionFromDto(dto: PromotionDto): Promotion {
	return {
		id: dto.id ?? "",
		title: dto.title ?? "",
		description: dto.description ?? "",
		link: dto.link ?? "",
		imageId: nullable(dto.imageId),
		startsAt: dto.startsAt ?? "",
		endsAt: dto.endsAt ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function promotionBody(input: PromotionInput) {
	return {
		title: input.title,
		description: input.description,
		link: input.link,
		imageId: optional(input.imageId),
		startsAt: input.startsAt,
		endsAt: input.endsAt,
	};
}

export const listPromotions = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/promotions", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, promotionFromDto);
	});

export const getPromotion = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(promotionKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/promotions/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return promotionFromDto(dto);
	});

export const createPromotion = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(promotionInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/promotions", {
				body: promotionBody(data),
			}),
		);
		return promotionFromDto(dto);
	});

export const updatePromotion = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: promotionKeySchema,
			values: promotionInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/promotions/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: promotionBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return promotionFromDto(dto);
	});

export const deletePromotion = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(promotionKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/jublawoma/promotions/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
