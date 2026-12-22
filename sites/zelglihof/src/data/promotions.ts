import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import type { PublicPromotion } from "../model/content";
import {
	parsePlatform,
	promotionFromPlatform,
	promotionPageSchema,
} from "./platform";

// The home page shows a short promotion strip; it never needs a full page.
const promotionsFeedSize = 3;

export const getPromotions = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicPromotion[]> => {
		const result = await dataOf(
			platformPublic().GET("/api/v1/public/zelglihof/promotions", {
				params: { query: { page: 0, size: promotionsFeedSize } },
			}),
		);
		const page = parsePlatform(promotionPageSchema, result);
		return (page.items ?? []).map(promotionFromPlatform);
	},
);
