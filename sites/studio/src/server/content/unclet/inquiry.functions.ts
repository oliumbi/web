import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Inquiry,
	inquiryInputSchema,
	inquiryKeySchema,
} from "@oliumbi/unclet-data/content/inquiry";
import type { InquiryStatus } from "@oliumbi/unclet-data/statuses";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { type Paged, platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, pagedStringQuery } from "../mapping";

// The platform OpenAPI reuses InquiryResponse for the Unclet and Zelglihof
// inquiry models, which have different fields. The Unclet admin resource
// actually returns the event-oriented fields below.
interface UncletInquiryDto {
	id?: string;
	status?: string;
	name?: string;
	email?: string;
	phone?: string;
	eventOn?: string | null;
	location?: string | null;
	guestCount?: number | null;
	note?: string | null;
	submissionId?: string | null;
	createdAt?: string;
	updatedAt?: string;
}

function inquiryFromDto(dto: UncletInquiryDto): Inquiry {
	return {
		id: dto.id ?? "",
		status: (dto.status ?? "new") as InquiryStatus,
		name: dto.name ?? "",
		email: dto.email ?? "",
		phone: dto.phone ?? "",
		eventOn: nullable(dto.eventOn),
		location: nullable(dto.location),
		guestCount: nullable(dto.guestCount),
		note: nullable(dto.note),
		submissionId: nullable(dto.submissionId),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listInquiries = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/inquiries", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page as unknown as Paged<UncletInquiryDto>, inquiryFromDto);
	});

export const getInquiry = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("unclet")])
	.validator(inquiryKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/unclet/inquiries/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return inquiryFromDto(dto as unknown as UncletInquiryDto);
	});

export const updateInquiry = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(
		z.strictObject({
			key: inquiryKeySchema,
			values: inquiryInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/unclet/inquiries/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: { status: data.values.status },
					updatedAt: data.updatedAt,
				},
			}),
		);
		return inquiryFromDto(dto as unknown as UncletInquiryDto);
	});

export const deleteInquiry = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("unclet")])
	.validator(inquiryKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/unclet/inquiries/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
