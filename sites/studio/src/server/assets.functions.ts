import {
	AppError,
	idSchema,
	mapErrors,
	pageSchema,
	siteSchema,
	slugSchema,
} from "@oliumbi/contracts";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AssetUsageEntry } from "../model/asset-usage";
import { assets } from "./assets.server";
import { studioAuthorization } from "./studio-authorization";

const assetInput = z.object({
	site: siteSchema,
	kind: z.enum(["images", "documents"]),
});
const listAssetInput = assetInput.extend(pageSchema.shape);
const visibilityInput = assetInput.extend({
	id: idSchema,
	visible: z.boolean(),
});
const deleteAssetInput = assetInput.extend({ id: idSchema });

async function loadAssetUsage(
	site: z.infer<typeof siteSchema>,
	kind: "images" | "documents",
	id: string,
): Promise<AssetUsageEntry[]> {
	if (kind === "images") return assets.images.usage(site, id);
	return assets.documents.usage(site, id);
}

export const getAssetUsage = createServerFn({ method: "GET" })
	.middleware([studioAuthorization(assetSite)])
	.validator(deleteAssetInput)
	.handler(async ({ data }) => loadAssetUsage(data.site, data.kind, data.id));

const imageInput = assetInput.extend({
	kind: z.literal("images"),
	id: idSchema,
});
const imageAltInput = imageInput.extend({
	alt: z.string().trim().max(300),
});

// The site middleware reads site and kind from either JSON or FormData.
function assetSite(data: unknown) {
	const parsed = assetInput.safeParse(
		data instanceof FormData ? Object.fromEntries(data) : data,
	);
	if (!parsed.success)
		throw new AppError("validation", "Site and asset kind are required");
	return parsed.data.site;
}

export const listAssets = createServerFn({ method: "GET" })
	.middleware([studioAuthorization(assetSite)])
	.validator(listAssetInput)
	.handler(async ({ data }) => {
		if (data.kind === "images") {
			return assets.images.list(data.site, data.page, data.size, {
				search: data.search || undefined,
			});
		}
		return assets.documents.list(data.site, data.page, data.size);
	});

export const setAssetVisibility = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(assetSite)])
	.validator(visibilityInput)
	.handler(async ({ data }) => {
		if (data.kind === "images") {
			await assets.images.visibility(data.site, data.id, data.visible);
			return;
		}
		await assets.documents.visibility(data.site, data.id, data.visible);
	});

export const deleteAsset = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(assetSite)])
	.validator(deleteAssetInput)
	.handler(async ({ data }) => {
		const usage = await loadAssetUsage(data.site, data.kind, data.id);
		if (usage.length > 0)
			throw new AppError("conflict", "Asset is still in use");
		if (data.kind === "images") {
			await assets.images.delete(data.site, data.id);
			return;
		}
		await assets.documents.delete(data.site, data.id);
	});

export const uploadAsset = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(assetSite)])
	.validator((input: unknown) => input as FormData)
	.handler(async ({ data }) =>
		// One boundary: the handler-level schema reads leave typed as validation
		// verdicts, never as raw ZodErrors across the server-function boundary.
		mapErrors(async () => {
			const input = assetInput.parse(Object.fromEntries(data));
			const file = data.get("file");
			if (!(file instanceof File))
				throw new AppError("validation", "File required");
			const visible = data.get("visible") === "true";
			if (input.kind === "documents") {
				const slug = slugSchema.parse(data.get("slug"));
				return assets.documents.upload(input.site, file, { visible, slug });
			}
			const alt = z
				.string()
				.trim()
				.max(300)
				.parse(data.get("alt") ?? "");
			return assets.images.upload(input.site, file, { visible, alt });
		}),
	);

export const getImageAsset = createServerFn({ method: "GET" })
	.middleware([studioAuthorization(assetSite)])
	.validator(imageInput)
	.handler(async ({ data }) => {
		return assets.images.get(data.site, data.id);
	});

export const updateImageAlt = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(assetSite)])
	.validator(imageAltInput)
	.handler(async ({ data }) => {
		return assets.images.alt(data.site, data.id, data.alt);
	});
