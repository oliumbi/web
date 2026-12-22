import { pageSchema } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { reviewSchema } from "@oliumbi/unclet-data/forms";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { PublicReview } from "../model/content";

function reviewFromSummary(record: Schemas["ReviewSummary"]): PublicReview {
	return {
		id: record.id ?? "",
		name: record.name ?? "",
		description: record.description ?? "",
		stars: record.stars ?? 0,
	};
}

export const sendReview = createServerFn({ method: "POST" })
	.validator(reviewSchema)
	.handler(async ({ data }) => {
		const result = await dataOf(
			platformPublic().POST("/api/v1/public/unclet/reviews", {
				body: data,
			}),
		);
		return { outcome: result.outcome ?? "accepted" };
	});

export const getReviewPage = createServerFn({ method: "GET" })
	.validator(z.object({ page: pageSchema.shape.page }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformPublic().GET("/api/v1/public/unclet/reviews", {
				params: { query: { page: data.page } },
			}),
		);
		return {
			items: (page.items ?? []).map(reviewFromSummary),
			nextPage: page.nextPage ?? null,
		};
	});
