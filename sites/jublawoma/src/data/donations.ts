import { commitmentSchema } from "@oliumbi/jublawoma-data/forms";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import type { PublicDonationCampaign } from "../model/donations";

export const submitCommitment = createServerFn({ method: "POST" })
	.validator(commitmentSchema)
	.handler(async ({ data }) => {
		try {
			const result = await dataOf(
				platformPublic().POST("/api/v1/public/jublawoma/donation-commitments", {
					body: {
						submissionId: data.submissionId,
						donationId: data.donationId,
						itemId: data.itemId,
						name: data.name,
						phone: data.phone,
						quantity: data.quantity,
						note: data.note,
						website: data.website,
					},
				}),
			);
			// The public form keeps its coarse "unavailable" bucket: a missing item,
			// an inactive donation, and an oversold item all read the same to the
			// donor. Callers that can act on the cause use the platform union.
			if (result.outcome === "committed")
				return {
					outcome: "committed" as const,
					reference: result.reference ?? "",
				};
			if (result.outcome === "invalid-increment")
				return { outcome: "invalid-increment" as const };
			return { outcome: "unavailable" as const };
		} catch {
			// Platform validation, conflicts and outages all leave the donor in the
			// same retryable bucket instead of surfacing a raw transport error.
			return { outcome: "unavailable" as const };
		}
	});

// The header only needs to know whether the donations tab should exist; the
// page itself still resolves the full campaign.
export const hasCurrentDonation = createServerFn({ method: "GET" }).handler(
	async (): Promise<boolean> => {
		const data = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/donations"),
		);
		return data.donation != null;
	},
);

export const getCurrentDonation = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicDonationCampaign | null> => {
		const data = await dataOf(
			platformPublic().GET("/api/v1/public/jublawoma/donations"),
		);
		const donation = data.donation;
		if (!donation) return null;
		return {
			id: donation.id ?? "",
			title: donation.title ?? "",
			description: donation.description ?? "",
			startsAt: donation.startsAt ?? "",
			endsAt: donation.endsAt ?? "",
			contact: donation.contact ?? "",
			items: (data.items ?? []).map((item) => ({
				id: item.id ?? "",
				name: item.name ?? "",
				description: item.detail ?? "",
				// Quantities stay decimal strings until this display boundary; the
				// view model rounds them for presentation only.
				quantity: Number(item.quantity ?? "0"),
				remaining: Number(item.remaining ?? "0"),
				step: Number(item.step ?? "0"),
				unit: item.unit ?? "",
			})),
		};
	},
);
