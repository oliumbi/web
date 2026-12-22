import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type ProductReservation,
	productReservationInputSchema,
	productReservationKeySchema,
} from "@oliumbi/zelglihof-data/content/product-reservation";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type ReservationDto = components["schemas"]["ProductReservationResponse"];

function reservationFromDto(dto: ReservationDto): ProductReservation {
	return {
		id: dto.id ?? "",
		productId: nullable(dto.productId),
		productVariantId: nullable(dto.productVariantId),
		productName: dto.productName ?? "",
		variantName: dto.variantName ?? "",
		variantDescription: nullable(dto.variantDescription),
		variantQuantity: nullable(dto.variantQuantity),
		variantPrice: dto.variantPrice ?? "",
		name: dto.name ?? "",
		phone: dto.phone ?? "",
		email: nullable(dto.email),
		quantity: dto.quantity ?? 0,
		note: nullable(dto.note),
		status: (dto.status ?? "new") as ProductReservation["status"],
		cancelledAt: nullable(dto.cancelledAt),
		cancelledBy: nullable(dto.cancelledBy),
		cancellationReason: nullable(dto.cancellationReason),
		stockRestored: dto.stockRestored ?? false,
		submissionId: nullable(dto.submissionId),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listProductReservations = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema.extend({ productId: idSchema.optional() }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/zelglihof/product-reservations",
				{
					params: {
						query: { ...pagedStringQuery(data), productId: data.productId },
					},
				},
			),
		);
		return mapPage(page, reservationFromDto);
	});

export const getProductReservation = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productReservationKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/zelglihof/product-reservations/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
		return reservationFromDto(dto);
	});

export const updateProductReservation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productReservationKeySchema,
			values: productReservationInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT(
				"/api/v1/studio/zelglihof/product-reservations/{id}",
				{
					params: { path: { id: data.key.id } },
					body: {
						values: { status: data.values.status },
						updatedAt: data.updatedAt,
					},
				},
			),
		);
		return reservationFromDto(dto);
	});

export const cancelProductReservation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productReservationKeySchema,
			reason: z.string().trim().max(500).nullable().optional(),
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST(
				"/api/v1/studio/zelglihof/product-reservations/{id}/cancel",
				{
					params: { path: { id: data.key.id } },
					body: {
						updatedAt: data.updatedAt,
						reason: optional(data.reason),
					},
				},
			),
		);
		return reservationFromDto(dto);
	});

export const deleteProductReservation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productReservationKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/zelglihof/product-reservations/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
	});
