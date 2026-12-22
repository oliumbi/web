import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type Donation,
	type DonationInput,
	donationInputSchema,
	donationKeySchema,
} from "@oliumbi/jublawoma-data/content/donation";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, pagedStringQuery } from "../mapping";

type DonationDto = components["schemas"]["DonationResponse"];

function donationFromDto(dto: DonationDto): Donation {
	return {
		id: dto.id ?? "",
		title: dto.title ?? "",
		description: dto.description ?? "",
		contact: dto.contact ?? "",
		startsAt: dto.startsAt ?? "",
		endsAt: dto.endsAt ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function donationBody(input: DonationInput) {
	return {
		title: input.title,
		description: input.description,
		contact: input.contact,
		startsAt: input.startsAt,
		endsAt: input.endsAt,
	};
}

export const listDonations = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/donations", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, donationFromDto);
	});

export const getDonation = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/donations/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return donationFromDto(dto);
	});

export const createDonation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/donations", {
				body: donationBody(data),
			}),
		);
		return donationFromDto(dto);
	});

export const updateDonation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: donationKeySchema,
			values: donationInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/donations/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: donationBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return donationFromDto(dto);
	});

export const deleteDonation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/jublawoma/donations/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
