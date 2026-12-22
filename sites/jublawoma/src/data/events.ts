import { pageSchema } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { PublicEvent } from "../model/content";
import { imageFromPlatform } from "./images";

function eventFromSummary(record: Schemas["EventSummary"]): PublicEvent {
	const title = record.title ?? "";
	return {
		id: record.id ?? "",
		title,
		startsOn: record.startsOn ?? "",
		endsOn: record.endsOn ?? "",
		location: record.location ?? "",
		image: imageFromPlatform(record.image, title),
	};
}

export const getNextEvent = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicEvent | null> => {
		const data = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/home"),
		);
		const event = data.nextEvent;
		return event ? eventFromSummary(event) : null;
	},
);

export const getEventPage = createServerFn({ method: "GET" })
	.validator(z.object({ page: pageSchema.shape.page }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/events", {
				params: { query: { page: data.page } },
			}),
		);
		return {
			items: (page.items ?? []).map(eventFromSummary),
			nextPage: page.nextPage ?? null,
		};
	});
