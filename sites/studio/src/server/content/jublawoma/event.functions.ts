import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type Event,
	type EventInput,
	eventInputSchema,
	eventKeySchema,
} from "@oliumbi/jublawoma-data/content/event";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type EventDto = components["schemas"]["EventResponse"];

function eventFromDto(dto: EventDto): Event {
	return {
		id: dto.id ?? "",
		name: dto.name ?? "",
		description: nullable(dto.description),
		location: dto.location ?? "",
		imageId: nullable(dto.imageId),
		startsOn: dto.startsOn ?? "",
		endsOn: dto.endsOn ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function eventBody(input: EventInput) {
	return {
		name: input.name,
		description: optional(input.description),
		location: input.location,
		imageId: optional(input.imageId),
		startsOn: input.startsOn,
		endsOn: input.endsOn,
	};
}

export const listEvents = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/events", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, eventFromDto);
	});

export const getEvent = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(eventKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/events/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return eventFromDto(dto);
	});

export const createEvent = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(eventInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/events", {
				body: eventBody(data),
			}),
		);
		return eventFromDto(dto);
	});

export const updateEvent = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: eventKeySchema,
			values: eventInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/events/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: eventBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return eventFromDto(dto);
	});

export const deleteEvent = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(eventKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/jublawoma/events/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
