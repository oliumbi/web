import type { AssetDocument, AssetImage } from "@oliumbi/assets";
import { AppError, type SiteId } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import type { AssetUsageEntry } from "../model/asset-usage";
import { fromPaged, platformForRequest } from "./platform.server";

// Spring binds Pageable from the flattened query parameters `page` and `size`;
// the generated contract wraps them in a `pageable` object.
const pageableQuery = { object: { style: "form" as const, explode: true } };

function imageFromPlatform(
	image: Schemas["ImageResponse"] | undefined,
): AssetImage {
	if (!image)
		throw new AppError("internal", "Platform returned an unexpected response");
	return {
		id: image.id ?? "",
		site: image.site ?? "",
		visible: image.visible ?? false,
		alt: image.alt ?? "",
		createdAt: image.createdAt ?? "",
		updatedAt: image.updatedAt ?? "",
	};
}

function documentFromPlatform(
	document: Schemas["DocumentResponse"] | undefined,
): AssetDocument {
	if (!document)
		throw new AppError("internal", "Platform returned an unexpected response");
	return {
		id: document.id ?? "",
		site: document.site ?? "",
		visible: document.visible ?? false,
		slug: document.slug ?? "",
		filename: document.filename ?? "",
		bytes: document.bytes ?? 0,
		checksum: document.checksum ?? "",
		createdAt: document.createdAt ?? "",
		updatedAt: document.updatedAt ?? "",
	};
}

export interface ImageVariant {
	size: string;
	contentType: string;
	width: number;
	height: number;
	bytes: number;
	checksum: string;
}

function imageDetailFromPlatform(detail: Schemas["ImageDetailResponse"]) {
	return {
		image: imageFromPlatform(detail.image),
		variants: (detail.variants ?? []).map(
			(variant): ImageVariant => ({
				size: variant.size ?? "",
				contentType: variant.contentType ?? "",
				width: variant.width ?? 0,
				height: variant.height ?? 0,
				bytes: variant.bytes ?? 0,
				checksum: variant.checksum ?? "",
			}),
		),
	};
}

function usageEntryFromPlatform(
	entry: Schemas["AssetUsageEntry"],
): AssetUsageEntry {
	const field =
		entry.field === "gallery" || entry.field === "document_slot"
			? entry.field
			: "image";
	return {
		site: (entry.site ?? "") as SiteId,
		section: entry.section ?? "",
		recordId: entry.recordId ?? null,
		label: entry.label ?? "",
		field,
	};
}

function uploadForm(metadata: Record<string, unknown>, file: File) {
	const form = new FormData();
	form.append(
		"metadata",
		new Blob([JSON.stringify(metadata)], { type: "application/json" }),
	);
	form.append("file", file, file.name);
	return form;
}

export const assets = {
	images: {
		async list(
			site: SiteId,
			page: number,
			size: number,
			options: { search?: string; visible?: boolean } = {},
		): Promise<{ items: AssetImage[]; nextPage: number | null }> {
			const result = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/images", {
					params: {
						query: {
							site,
							search: options.search || undefined,
							visible: options.visible,
							pageable: { page, size },
						},
					},
					querySerializer: pageableQuery,
				}),
			);
			const paged = fromPaged(result);
			return {
				items: paged.items.map(imageFromPlatform),
				nextPage: paged.nextPage,
			};
		},
		async get(site: SiteId, id: string): Promise<AssetImage> {
			const detail = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/images/{id}", {
					params: { path: { id }, query: { site } },
				}),
			);
			return imageFromPlatform(detail.image);
		},
		async upload(
			site: SiteId,
			file: File,
			input: { visible: boolean; alt?: string },
		): Promise<{ image: AssetImage; variants: ImageVariant[] }> {
			const form = uploadForm(
				{ visible: input.visible, alt: input.alt ?? "" },
				file,
			);
			const detail = await dataOf(
				platformForRequest().POST("/api/v1/studio/assets/images", {
					params: { query: { site } },
					body: form as unknown as {
						metadata: { visible?: boolean; alt?: string };
						file: string;
					},
				}),
			);
			return imageDetailFromPlatform(detail);
		},
		async visibility(site: SiteId, id: string, visible: boolean) {
			await dataOf(
				platformForRequest().PATCH(
					"/api/v1/studio/assets/images/{id}/visibility",
					{
						params: { path: { id }, query: { site } },
						body: { visible },
					},
				),
			);
		},
		async alt(site: SiteId, id: string, alt: string): Promise<AssetImage> {
			const updated = await dataOf(
				platformForRequest().PATCH("/api/v1/studio/assets/images/{id}", {
					params: { path: { id }, query: { site } },
					body: { alt },
				}),
			);
			return imageFromPlatform(updated);
		},
		async delete(site: SiteId, id: string) {
			await dataOf(
				platformForRequest().DELETE("/api/v1/studio/assets/images/{id}", {
					params: { path: { id }, query: { site } },
				}),
			);
		},
		async usage(site: SiteId, id: string): Promise<AssetUsageEntry[]> {
			const entries = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/images/{id}/usage", {
					params: { path: { id }, query: { site } },
				}),
			);
			return entries.map(usageEntryFromPlatform);
		},
	},
	documents: {
		async list(
			site: SiteId,
			page: number,
			size: number,
			options: { visible?: boolean } = {},
		): Promise<{ items: AssetDocument[]; nextPage: number | null }> {
			const result = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/documents", {
					params: {
						query: {
							site,
							visible: options.visible,
							pageable: { page, size },
						},
					},
					querySerializer: pageableQuery,
				}),
			);
			const paged = fromPaged(result);
			return {
				items: paged.items.map(documentFromPlatform),
				nextPage: paged.nextPage,
			};
		},
		async get(site: SiteId, id: string): Promise<AssetDocument> {
			const document = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/documents/{id}", {
					params: { path: { id }, query: { site } },
				}),
			);
			return documentFromPlatform(document);
		},
		async upload(
			site: SiteId,
			file: File,
			input: { visible: boolean; slug: string },
		): Promise<AssetDocument> {
			const form = uploadForm(
				{ slug: input.slug, visible: input.visible },
				file,
			);
			const document = await dataOf(
				platformForRequest().POST("/api/v1/studio/assets/documents", {
					params: { query: { site } },
					body: form as unknown as {
						metadata: { slug: string; visible?: boolean };
						file: string;
					},
				}),
			);
			return documentFromPlatform(document);
		},
		async visibility(site: SiteId, id: string, visible: boolean) {
			await dataOf(
				platformForRequest().PATCH(
					"/api/v1/studio/assets/documents/{id}/visibility",
					{
						params: { path: { id }, query: { site } },
						body: { visible },
					},
				),
			);
		},
		async delete(site: SiteId, id: string) {
			await dataOf(
				platformForRequest().DELETE("/api/v1/studio/assets/documents/{id}", {
					params: { path: { id }, query: { site } },
				}),
			);
		},
		async usage(site: SiteId, id: string): Promise<AssetUsageEntry[]> {
			const entries = await dataOf(
				platformForRequest().GET("/api/v1/studio/assets/documents/{id}/usage", {
					params: { path: { id }, query: { site } },
				}),
			);
			return entries.map(usageEntryFromPlatform);
		},
	},
};
