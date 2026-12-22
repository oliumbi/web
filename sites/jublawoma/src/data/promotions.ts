import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import type { PublicPromotion } from "../model/content";
import { imageFromPlatform } from "./images";

function promotionFromSummary(
	record: Schemas["JublawomaPromotionSummary"],
): PublicPromotion {
	const title = record.title ?? "";
	return {
		id: record.id ?? "",
		title,
		description: record.description ?? "",
		link: record.link ?? "",
		image: imageFromPlatform(record.image, title),
	};
}

export const getPromotions = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicPromotion[]> => {
		const data = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/home"),
		);
		return (data.promotions ?? []).map(promotionFromSummary);
	},
);
