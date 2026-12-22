import { publicImageUrl } from "@oliumbi/assets/urls";
import { errorCode, pageSchema, slugSchema } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
	ContentImage,
	PublicShowcase,
	ShowcaseSummary,
} from "../model/content";

function imageFromSummary(
	image: Schemas["ImageSummary"] | null | undefined,
	fallbackAlt: string,
): ContentImage | null {
	if (!image?.id) return null;
	const alt = image.alt?.trim();
	return {
		id: image.id,
		src: publicImageUrl(image.id),
		alt: alt ? alt : fallbackAlt,
	};
}

function showcaseSummaryFromPlatform(
	record: Schemas["ShowcaseSummary"],
): ShowcaseSummary {
	const title = record.title ?? "";
	return {
		id: record.id ?? "",
		slug: record.slug ?? "",
		title,
		excerpt: record.excerpt ?? "",
		location: record.location ?? "",
		guestCount: record.guestCount ?? 0,
		image: imageFromSummary(record.image, title),
	};
}

function showcaseFromPlatform(
	record: Schemas["ShowcaseDetail"],
): PublicShowcase {
	const title = record.title ?? "";
	const gallery: ContentImage[] = [];
	for (const image of record.gallery ?? []) {
		const mapped = imageFromSummary(image, title);
		if (mapped) gallery.push(mapped);
	}
	return {
		id: record.id ?? "",
		slug: record.slug ?? "",
		title,
		body: record.body ?? "",
		location: record.location ?? "",
		guestCount: record.guestCount ?? 0,
		image: imageFromSummary(record.image, title),
		publishedOn: record.publishedOn ?? null,
		gallery,
	};
}

export const getShowcasePage = createServerFn({ method: "GET" })
	.validator(z.object({ page: pageSchema.shape.page }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformPublic().GET("/api/v1/public/unclet/showcases", {
				params: { query: { page: data.page } },
			}),
		);
		return {
			items: (page.items ?? []).map(showcaseSummaryFromPlatform),
			nextPage: page.nextPage ?? null,
		};
	});

export const getShowcase = createServerFn({ method: "GET" })
	.validator(z.object({ slug: slugSchema }))
	.handler(async ({ data }) => {
		try {
			const record = await dataOf(
				platformPublic().GET("/api/v1/public/unclet/showcases/{slug}", {
					params: { path: { slug: data.slug } },
				}),
			);
			return showcaseFromPlatform(record);
		} catch (error) {
			if (errorCode(error) === "not-found") return null;
			throw error;
		}
	});
