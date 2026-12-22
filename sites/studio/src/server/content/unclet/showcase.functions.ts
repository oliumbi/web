import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Showcase,
	type ShowcaseInput,
	showcaseInputSchema,
	showcaseKeySchema,
} from "@oliumbi/unclet-data/content/showcase";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type ShowcaseDto = components["schemas"]["ShowcaseResponse"];

function showcaseFromDto(dto: ShowcaseDto): Showcase {
	return {
		id: dto.id ?? "",
		slug: dto.slug ?? "",
		title: dto.title ?? "",
		location: dto.location ?? "",
		guestCount: dto.guestCount ?? 0,
		imageId: nullable(dto.imageId),
		published: dto.published ?? false,
		publishedOn: nullable(dto.publishedOn),
		body: nullable(dto.body),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function showcaseBody(input: ShowcaseInput) {
	return {
		slug: input.slug,
		title: input.title,
		location: input.location,
		guestCount: input.guestCount,
		imageId: optional(input.imageId),
		published: input.published,
		publishedOn: optional(input.publishedOn),
		body: optional(input.body),
	};
}

export const listShowcases = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/showcases", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, showcaseFromDto);
	});

export const getShowcase = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/showcases/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return showcaseFromDto(dto);
	});

export const createShowcase = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/unclet/showcases", {
				body: showcaseBody(data),
			}),
		);
		return showcaseFromDto(dto);
	});

export const updateShowcase = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(
		z.strictObject({
			key: showcaseKeySchema,
			values: showcaseInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/unclet/showcases/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: showcaseBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return showcaseFromDto(dto);
	});

export const deleteShowcase = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(showcaseKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/unclet/showcases/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
