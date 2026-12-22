import { idSchema, pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type ProductVariant,
	type ProductVariantInput,
	productVariantInputSchema,
	productVariantKeySchema,
} from "@oliumbi/zelglihof-data/content/product-variant";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type ProductVariantDto = components["schemas"]["ProductVariantResponse"];

function productVariantFromDto(dto: ProductVariantDto): ProductVariant {
	return {
		id: dto.id ?? "",
		productId: dto.productId ?? "",
		name: dto.name ?? "",
		description: nullable(dto.description),
		imageId: nullable(dto.imageId),
		price: dto.price ?? "",
		quantity: nullable(dto.quantity),
		archivedAt: nullable(dto.archivedAt),
		archivedBy: nullable(dto.archivedBy),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function productVariantBody(input: ProductVariantInput) {
	return {
		productId: input.productId,
		name: input.name,
		description: optional(input.description),
		imageId: optional(input.imageId),
		price: input.price,
		quantity: optional(input.quantity),
	};
}

export const listProductVariants = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema.extend({ productId: idSchema }))
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/product-variants", {
				params: {
					query: { ...pagedStringQuery(data), productId: data.productId },
				},
			}),
		);
		return mapPage(page, productVariantFromDto);
	});

export const getProductVariant = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productVariantKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/zelglihof/product-variants/{id}",
				{
					params: { path: { id: data.id } },
				},
			),
		);
		return productVariantFromDto(dto);
	});

export const createProductVariant = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productVariantInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/zelglihof/product-variants", {
				body: productVariantBody(data),
			}),
		);
		return productVariantFromDto(dto);
	});

export const updateProductVariant = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productVariantKeySchema,
			values: productVariantInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT(
				"/api/v1/studio/zelglihof/product-variants/{id}",
				{
					params: { path: { id: data.key.id } },
					body: {
						values: productVariantBody(data.values),
						updatedAt: data.updatedAt,
					},
				},
			),
		);
		return productVariantFromDto(dto);
	});

export const archiveProductVariant = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productVariantKeySchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST(
				"/api/v1/studio/zelglihof/product-variants/{id}/archive",
				{
					params: { path: { id: data.key.id } },
					body: { updatedAt: data.updatedAt },
				},
			),
		);
		return productVariantFromDto(dto);
	});

export const deleteProductVariant = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productVariantKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/zelglihof/product-variants/{id}",
				{ params: { path: { id: data.id } } },
			),
		);
	});
