import { pageSchema, timestampSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Product,
	type ProductInput,
	productInputSchema,
	productKeySchema,
} from "@oliumbi/zelglihof-data/content/product";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { mapPage, nullable, optional, pagedStringQuery } from "../mapping";

type ProductDto = components["schemas"]["ZelglihofStudioProductResponse"];

function productFromDto(dto: ProductDto): Product {
	return {
		id: dto.id ?? "",
		name: dto.name ?? "",
		description: dto.description ?? "",
		body: dto.body ?? "",
		imageId: nullable(dto.imageId),
		visible: dto.visible ?? false,
		reservable: dto.reservable ?? false,
		startsAt: nullable(dto.startsAt),
		endsAt: nullable(dto.endsAt),
		archivedAt: nullable(dto.archivedAt),
		archivedBy: nullable(dto.archivedBy),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

function productBody(input: ProductInput) {
	return {
		name: input.name,
		description: input.description,
		body: input.body,
		imageId: optional(input.imageId),
		visible: input.visible,
		reservable: input.reservable,
		startsAt: optional(input.startsAt),
		endsAt: optional(input.endsAt),
	};
}

export const listProducts = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/products", {
				params: { query: pagedStringQuery(data) },
			}),
		);
		return mapPage(page, productFromDto);
	});

export const getProduct = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/products/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return productFromDto(dto);
	});

export const createProduct = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productInputSchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST("/api/v1/studio/zelglihof/products", {
				body: productBody(data),
			}),
		);
		return productFromDto(dto);
	});

export const updateProduct = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productKeySchema,
			values: productInputSchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().PUT("/api/v1/studio/zelglihof/products/{id}", {
				params: { path: { id: data.key.id } },
				body: {
					values: productBody(data.values),
					updatedAt: data.updatedAt,
				},
			}),
		);
		return productFromDto(dto);
	});

export const archiveProduct = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(
		z.strictObject({
			key: productKeySchema,
			updatedAt: timestampSchema,
		}),
	)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().POST(
				"/api/v1/studio/zelglihof/products/{id}/archive",
				{
					params: { path: { id: data.key.id } },
					body: { updatedAt: data.updatedAt },
				},
			),
		);
		return productFromDto(dto);
	});

export const deleteProduct = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(productKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/zelglihof/products/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
