import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Inquiry,
	inquiryInputSchema,
	inquiryKeySchema,
} from "@oliumbi/zelglihof-data/content/inquiry";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, pagedStringQuery } from "../mapping";

type InquiryDto = components["schemas"]["ZelglihofStudioInquiryResponse"];

function inquiryFromDto(dto: InquiryDto): Inquiry {
	return {
		id: dto.id ?? "",
		status: (dto.status ?? "new") as Inquiry["status"],
		subject: (dto.subject ?? "other") as Inquiry["subject"],
		name: dto.name ?? "",
		phone: dto.phone ?? "",
		email: nullable(dto.email),
		message: dto.message ?? "",
		submissionId: nullable(dto.submissionId),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listInquiries = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/inquiries", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, inquiryFromDto);
	});

export const getInquiry = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(inquiryKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/inquiries/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return inquiryFromDto(dto);
	});

export const updateInquiry = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: inquiryKeySchema,
			values: inquiryInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/zelglihof/inquiries/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: { status: data.values.status },
					updatedAt: data.updatedAt,
				},
			}),
		);
		return inquiryFromDto(dto);
	});

export const deleteInquiry = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(inquiryKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/zelglihof/inquiries/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
