import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import {
	type Member,
	type MemberInput,
	memberInputSchema,
	memberKeySchema,
} from "@oliumbi/jublawoma-data/content/member";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type MemberDto = components["schemas"]["MemberResponse"];

function memberFromDto(dto: MemberDto): Member {
	return {
		id: dto.id ?? "",
		name: dto.name ?? "",
		leadership: dto.leadership ?? false,
		imageId: nullable(dto.imageId),
		groupName: dto.groupName ?? "",
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function memberBody(input: MemberInput) {
	return {
		name: input.name,
		imageId: optional(input.imageId),
		groupName: input.groupName,
		leadership: input.leadership,
	};
}

export const listMembers = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/members", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, memberFromDto);
	});

export const getMember = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(memberKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/jublawoma/members/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return memberFromDto(dto);
	});

export const createMember = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(memberInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/jublawoma/members", {
				body: memberBody(data),
			}),
		);
		return memberFromDto(dto);
	});

export const updateMember = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(
		z.strictObject({
			key: memberKeySchema,
			values: memberInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/jublawoma/members/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: memberBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return memberFromDto(dto);
	});

export const deleteMember = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(memberKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/jublawoma/members/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
