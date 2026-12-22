import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Campaign,
	campaignInputSchema,
	campaignKeySchema,
} from "@oliumbi/zelglihof-data/content/campaign";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { pagedNumberQuery } from "../mapping";

type CampaignDto = components["schemas"]["CampaignResponse"];

function campaignFromDto(dto: CampaignDto): Campaign {
	return {
		id: dto.id ?? "",
		subject: dto.subject ?? "",
		body: dto.body ?? "",
		status: (dto.status ?? "draft") as Campaign["status"],
		recipientCount: dto.recipientCount ?? 0,
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listCampaigns = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/campaigns", {
				params: { query: pagedNumberQuery(data) },
			}),
		);
		return {
			items: (page.items ?? []).map(campaignFromDto),
			nextPage: page.nextPage ?? null,
		};
	});

export const getCampaign = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(campaignKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/campaigns/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return campaignFromDto(dto);
	});

export const createCampaign = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(campaignInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/zelglihof/campaigns", {
				body: { subject: data.subject, body: data.body },
			}),
		);
		return campaignFromDto(dto);
	});

export const updateCampaign = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: campaignKeySchema,
			values: campaignInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/zelglihof/campaigns/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					subject: data.values.subject,
					body: data.values.body,
					updatedAt: data.updatedAt,
				},
			}),
		);
		return campaignFromDto(dto);
	});

export const deleteCampaign = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(campaignKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/zelglihof/campaigns/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
