import { isAppError, pageSchema, slugSchema } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { ContentImage, PublicStory, StorySummary } from "../model/content";
import { imageFromId, imageFromPlatform } from "./images";

function storySummaryFromSummary(
	record: Schemas["StorySummary"],
): StorySummary {
	const title = record.title ?? "";
	return {
		id: record.id ?? "",
		slug: record.slug ?? "",
		title,
		description: record.description ?? "",
		publishedOn: record.publishedOn ?? null,
		image: imageFromPlatform(record.image, title),
	};
}

function storyFromDetail(record: Schemas["StoryDetail"]): PublicStory {
	const title = record.title ?? "";
	const coverImage = imageFromPlatform(record.image, title);
	// One gallery entry per image: an image attached twice would otherwise yield
	// duplicate React keys and two identical tiles (J-18).
	const attached = new Set<string>();
	const gallery: ContentImage[] = [];
	for (const image of record.gallery ?? []) {
		if (!image?.id || attached.has(image.id)) continue;
		attached.add(image.id);
		gallery.push(imageFromId(image.id, image.alt ?? ""));
	}
	const cover = coverImage ?? gallery[0] ?? null;
	return {
		id: record.id ?? "",
		slug: record.slug ?? "",
		title,
		description: record.description ?? "",
		publishedOn: record.publishedOn ?? null,
		body: record.body ?? "",
		author: record.author ?? "",
		image: cover,
		gallery: gallery.filter((image) => image.id !== cover?.id),
	};
}

export const getStory = createServerFn({ method: "GET" })
	.validator(z.object({ slug: slugSchema }))
	.handler(async ({ data }): Promise<PublicStory | null> => {
		try {
			const story = await dataOf(
				platformPublic().GET("/api/v1/public/jublawoma/stories/{slug}", {
					params: { path: { slug: data.slug } },
				}),
			);
			return storyFromDetail(story);
		} catch (error) {
			if (isAppError(error) && error.code === "not-found") return null;
			throw error;
		}
	});

export const getStoryPage = createServerFn({ method: "GET" })
	.validator(z.object({ page: pageSchema.shape.page }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/stories", {
				params: { query: { page: data.page } },
			}),
		);
		return {
			items: (page.items ?? []).map(storySummaryFromSummary),
			nextPage: page.nextPage ?? null,
		};
	});
