import { idSchema, pageSchema } from "@oliumbi/contracts";
import {
	type DonationCommitment,
	donationCommitmentKeySchema,
} from "@oliumbi/jublawoma-data/content/donation-commitment";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { type Paged, platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, pagedStringQuery } from "../mapping";

// The platform OpenAPI reuses DonationCommitmentResponse for both the public
// commit result and this admin record, so the generated type describes the
// wrong shape. The admin resource actually returns the model fields below.
interface DonationCommitmentDto {
	id?: string;
	donationId?: string | null;
	donationItemId?: string | null;
	donationTitle?: string;
	itemName?: string;
	itemDetail?: string | null;
	itemQuantity?: string;
	step?: string;
	unit?: string;
	name?: string;
	phone?: string;
	quantity?: string;
	note?: string | null;
	submissionId?: string | null;
	createdAt?: string;
	updatedAt?: string;
}

function donationCommitmentFromDto(
	dto: DonationCommitmentDto,
): DonationCommitment {
	return {
		id: dto.id ?? "",
		donationId: nullable(dto.donationId),
		donationItemId: nullable(dto.donationItemId),
		donationTitle: dto.donationTitle ?? "",
		itemName: dto.itemName ?? "",
		itemDetail: nullable(dto.itemDetail),
		itemQuantity: dto.itemQuantity ?? "",
		step: dto.step ?? "",
		unit: dto.unit ?? "",
		name: dto.name ?? "",
		phone: dto.phone ?? "",
		quantity: dto.quantity ?? "",
		note: nullable(dto.note),
		submissionId: nullable(dto.submissionId),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listDonationCommitments = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(pageSchema.extend({ donationId: idSchema.optional() }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/jublawoma/donation-commitments",
				{
					params: {
						query: { ...pagedStringQuery(data), donationId: data.donationId },
					},
				},
			),
		);
		return mapPage(
			page as unknown as Paged<DonationCommitmentDto>,
			donationCommitmentFromDto,
		);
	});

export const getDonationCommitment = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationCommitmentKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/jublawoma/donation-commitments/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
		return donationCommitmentFromDto(dto as unknown as DonationCommitmentDto);
	});

export const deleteDonationCommitment = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("jublawoma")])
	.validator(donationCommitmentKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/jublawoma/donation-commitments/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
	});
