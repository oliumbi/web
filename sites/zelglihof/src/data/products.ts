import {
	idSchema,
	isAppError,
	type Page,
	pageSchema,
} from "@oliumbi/contracts";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Product, ProductSummary } from "../model/content";
import {
	parsePlatform,
	productFromPlatform,
	productPageSchema,
	productResponseSchema,
	productSummaryFromPlatform,
} from "./platform";

const pageInput = z.object({
	page: pageSchema.shape.page,
	size: pageSchema.shape.size.optional(),
});

export const getProductPage = createServerFn({ method: "GET" })
	.validator(pageInput)
	.handler(async ({ data }): Promise<Page<ProductSummary>> => {
		const result = await dataOf(
			platformPublic().GET("/api/v1/public/zelglihof/products", {
				params: {
					query:
						data.size === undefined
							? { page: data.page }
							: { page: data.page, size: data.size },
				},
			}),
		);
		const page = parsePlatform(productPageSchema, result);
		return {
			items: (page.items ?? []).map(productSummaryFromPlatform),
			nextPage: page.nextPage ?? null,
		};
	});

export const getProduct = createServerFn({ method: "GET" })
	.validator(z.object({ id: idSchema }))
	.handler(async ({ data }): Promise<Product | null> => {
		try {
			const result = await dataOf(
				platformPublic().GET("/api/v1/public/zelglihof/products/{productId}", {
					params: { path: { productId: data.id } },
				}),
			);
			return productFromPlatform(parsePlatform(productResponseSchema, result));
		} catch (error) {
			if (isAppError(error) && error.code === "not-found") return null;
			throw error;
		}
	});
