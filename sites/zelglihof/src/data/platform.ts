import { publicImageUrl } from "@oliumbi/assets/urls";
import { AppError } from "@oliumbi/contracts";
import { z } from "zod";
import type {
	Product,
	ProductSummary,
	PublicPromotion,
	Update,
	UpdateSummary,
} from "../model/content";
import { formatArticleDate } from "../model/dates";

/*
 * Platform public DTOs mapped into the site's view models. These schemas
 * validate the public wire shape at the server-function boundary so a contract
 * drift fails as a typed internal error rather than leaking into components.
 */

export function parsePlatform<T>(schema: z.ZodType<T>, value: unknown): T {
	const parsed = schema.safeParse(value);
	if (!parsed.success)
		throw new AppError("internal", "Platform returned an unexpected response");
	return parsed.data;
}

const imageSchema = z
	.object({
		id: z.string(),
		alt: z.string().nullable().optional(),
	})
	.nullable()
	.optional();

type PlatformImage = z.infer<typeof imageSchema>;

function imageFields(image: PlatformImage): {
	image: string;
	imageAlt: string;
} {
	if (!image) return { image: "", imageAlt: "" };
	return {
		image: publicImageUrl(image.id),
		imageAlt: image.alt ?? "",
	};
}

const availabilitySchema = z.object({
	state: z.enum(["reservation-open", "sold-out", "off-season", "farm-shop"]),
	labelKey: z.enum([
		"zelglihof_availability_reservation_open",
		"zelglihof_availability_sold_out",
		"zelglihof_availability_off_season",
		"zelglihof_availability_farm_shop",
	]),
});

const variantStockSchema = z.object({
	state: z.enum(["untracked", "in-stock", "sold-out"]),
	remaining: z.number().int().nullable().optional(),
	labelKey: z
		.enum([
			"zelglihof_variant_stock_remaining",
			"zelglihof_availability_sold_out",
		])
		.nullable()
		.optional(),
});

const variantSchema = z.object({
	id: z.string(),
	name: z.string(),
	price: z.string(),
	description: z.string().nullable().optional(),
	image: imageSchema,
	stock: variantStockSchema,
});

const productSchema = z.object({
	id: z.string(),
	name: z.string(),
	description: z.string().nullable().optional(),
	body: z.string().nullable().optional(),
	image: imageSchema,
	availability: availabilitySchema,
	variants: z.array(variantSchema).nullable().optional(),
});

export const productPageSchema = z.object({
	items: z.array(productSchema).nullable().optional(),
	nextPage: z.number().int().nullable().optional(),
});

export const productResponseSchema = productSchema;

export function productSummaryFromPlatform(
	record: z.infer<typeof productSchema>,
): ProductSummary {
	return {
		id: record.id,
		name: record.name,
		description: record.description ?? "",
		...imageFields(record.image),
		availability: record.availability,
		reservationOpen: record.availability.state === "reservation-open",
	};
}

export function productFromPlatform(
	record: z.infer<typeof productSchema>,
): Product {
	return {
		...productSummaryFromPlatform(record),
		body: record.body ?? "",
		variants: (record.variants ?? []).map((variant) => ({
			id: variant.id,
			name: variant.name,
			price: variant.price,
			description: variant.description ?? "",
			...imageFields(variant.image),
			stock: {
				state: variant.stock.state,
				remaining: variant.stock.remaining ?? null,
				labelKey: variant.stock.labelKey ?? null,
			},
		})),
	};
}

const promotionSchema = z.object({
	id: z.string(),
	title: z.string(),
	description: z.string().nullable().optional(),
	link: z.string(),
	image: imageSchema,
});

export const promotionPageSchema = z.object({
	items: z.array(promotionSchema).nullable().optional(),
	nextPage: z.number().int().nullable().optional(),
});

export function promotionFromPlatform(
	record: z.infer<typeof promotionSchema>,
): PublicPromotion {
	return {
		id: record.id,
		title: record.title,
		description: record.description ?? "",
		link: record.link,
	};
}

const articleSummarySchema = z.object({
	id: z.string(),
	slug: z.string(),
	title: z.string(),
	description: z.string().nullable().optional(),
	publishedOn: z.string().nullable().optional(),
	image: imageSchema,
});

export const articlePageSchema = z.object({
	items: z.array(articleSummarySchema).nullable().optional(),
	nextPage: z.number().int().nullable().optional(),
});

export const articleDetailSchema = articleSummarySchema.extend({
	body: z.string().nullable().optional(),
	gallery: z
		.array(
			z.object({
				id: z.string(),
				description: z.string().nullable().optional(),
			}),
		)
		.nullable()
		.optional(),
});

export function updateSummaryFromPlatform(
	record: z.infer<typeof articleSummarySchema>,
): UpdateSummary {
	const publishedOn = record.publishedOn ?? "";
	return {
		id: record.id,
		slug: record.slug,
		title: record.title,
		description: record.description ?? "",
		...imageFields(record.image),
		date: publishedOn ? formatArticleDate(publishedOn) : "",
		dateIso: publishedOn,
	};
}

export function updateFromPlatform(
	record: z.infer<typeof articleDetailSchema>,
): Update {
	return {
		...updateSummaryFromPlatform(record),
		body: record.body ?? "",
		images: (record.gallery ?? []).map((image) => ({
			id: image.id,
			src: publicImageUrl(image.id),
			description: image.description ?? "",
		})),
	};
}

export const inquiryResponseSchema = z.object({
	outcome: z.literal("accepted"),
	reference: z.string(),
});

export const reservationResponseSchema = z.discriminatedUnion("outcome", [
	z.object({ outcome: z.literal("reserved"), reference: z.string() }),
	z.object({
		outcome: z.literal("unavailable"),
		reference: z.string().nullable().optional(),
	}),
]);

export const subscriptionResponseSchema = z.object({
	outcome: z.enum(["confirmation-sent", "suppressed"]),
});

export const confirmationResponseSchema = z.object({
	outcome: z.enum(["confirmed", "already-confirmed", "invalid", "expired"]),
});

export const unsubscribeResponseSchema = z.object({
	outcome: z.enum(["unsubscribed", "already-unsubscribed", "invalid"]),
});
