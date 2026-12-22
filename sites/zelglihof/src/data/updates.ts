import {
	isAppError,
	type Page,
	pageSchema,
	slugSchema,
} from "@oliumbi/contracts";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Update, UpdateSummary } from "../model/content";
import {
	articleDetailSchema,
	articlePageSchema,
	parsePlatform,
	updateFromPlatform,
	updateSummaryFromPlatform,
} from "./platform";

const pageInput = z.object({
	page: pageSchema.shape.page,
	size: pageSchema.shape.size.optional(),
});

export const getUpdatePage = createServerFn({ method: "GET" })
	.validator(pageInput)
	.handler(async ({ data }): Promise<Page<UpdateSummary>> => {
		const result = await dataOf(
			platformPublic().GET("/api/v1/public/zelglihof/latest", {
				params: {
					query:
						data.size === undefined
							? { page: data.page }
							: { page: data.page, size: data.size },
				},
			}),
		);
		const page = parsePlatform(articlePageSchema, result);
		return {
			items: (page.items ?? []).map(updateSummaryFromPlatform),
			nextPage: page.nextPage ?? null,
		};
	});

export const getUpdate = createServerFn({ method: "GET" })
	.validator(z.object({ slug: slugSchema }))
	.handler(async ({ data }): Promise<Update | null> => {
		try {
			const result = await dataOf(
				platformPublic().GET("/api/v1/public/zelglihof/latest/{slug}", {
					params: { path: { slug: data.slug } },
				}),
			);
			return updateFromPlatform(parsePlatform(articleDetailSchema, result));
		} catch (error) {
			if (isAppError(error) && error.code === "not-found") return null;
			throw error;
		}
	});
