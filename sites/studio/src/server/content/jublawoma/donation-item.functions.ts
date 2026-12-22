import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type DonationItem,
	type DonationItemInput,
	donationItemInputSchema,
	donationItemKeySchema,
} from "@oliumbi/jublawoma-data/content/donation-item";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type DonationItemDto = components["schemas"]["DonationItemResponse"];

function donationItemFromDto(dto: DonationItemDto): DonationItem {
	return {
		id: dto.id ?? "",
		donationId: dto.donationId ?? "",
		name: dto.name ?? "",
		detail: nullable(dto.detail),
		quantity: dto.quantity ?? "",
		step: dto.step ?? "",
		unit: dto.unit ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function donationItemBody(input: DonationItemInput) {
	return {
		donationId: input.donationId,
		name: input.name,
		detail: optional(input.detail),
		quantity: input.quantity,
		step: input.step,
		unit: input.unit,
	};
}

export const listDonationItems = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema.extend({ donationId: idSchema }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/donation-items", {
				params: {
					query: { ...pagedStringQuery(data), donationId: data.donationId },
				},
			}),
		);
		return mapPage(page, donationItemFromDto);
	});

export const getDonationItem = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationItemKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/donation-items/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return donationItemFromDto(dto);
	});

export const createDonationItem = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationItemInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/donation-items", {
				body: donationItemBody(data),
			}),
		);
		return donationItemFromDto(dto);
	});

export const updateDonationItem = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: donationItemKeySchema,
			values: donationItemInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/donation-items/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: donationItemBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return donationItemFromDto(dto);
	});

export const deleteDonationItem = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationItemKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/jublawoma/donation-items/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
	});
