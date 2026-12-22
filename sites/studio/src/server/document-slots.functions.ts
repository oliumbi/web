import { idSchema } from "@oliumbi/contracts";
import {
	documentSlotKeySchema,
	documentSlotKeys,
} from "@oliumbi/jublawoma-data/document-slot";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { assets } from "./assets.server";
import { platformForRequest } from "./platform.server";
import { studioAuthorization } from "./studio-authorization";

const slotSite = "jublawoma";

export const listDocumentSlots = createServerFn({ method: "GET" })
	.middleware([studioAuthorization(slotSite)])
	.handler(async () => {
		const rows = await dataOf(
			platformForRequest().GET("/api/v1/studio/assets/document-slots", {
				params: { query: { site: slotSite } },
			}),
		);
		const byKey = new Map(
			(rows ?? []).flatMap((row) => (row.key ? [[row.key, row] as const] : [])),
		);
		const slots = await Promise.all(
			documentSlotKeys.map(async (key) => {
				const row = byKey.get(key);
				if (!row?.documentId) return { key, document: null, updatedAt: null };
				try {
					const document = await assets.documents.get(slotSite, row.documentId);
					return { key, document, updatedAt: row.updatedAt ?? null };
				} catch {
					return { key, document: null, updatedAt: row.updatedAt ?? null };
				}
			}),
		);
		const documents = await assets.documents.list(slotSite, 0, 100);
		return { slots, documents: documents.items };
	});

export const assignDocumentSlot = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(slotSite)])
	.validator(z.object({ key: documentSlotKeySchema, documentId: idSchema }))
	.handler(async ({ data }) => {
		const result = await dataOf(
			platformForRequest().POST("/api/v1/studio/assets/document-slots/{key}", {
				params: { path: { key: data.key }, query: { site: slotSite } },
				body: { documentId: data.documentId },
			}),
		);
		return {
			key: result.key ?? data.key,
			documentId: result.documentId ?? data.documentId,
			createdAt: result.createdAt ?? "",
			updatedAt: result.updatedAt ?? "",
		};
	});

export const clearDocumentSlot = createServerFn({ method: "POST" })
	.middleware([studioAuthorization(slotSite)])
	.validator(z.object({ key: documentSlotKeySchema }))
	.handler(async ({ data }) => {
		const result = await dataOf(
			platformForRequest().DELETE(
				"/api/v1/studio/assets/document-slots/{key}",
				{
					params: { path: { key: data.key }, query: { site: slotSite } },
				},
			),
		);
		return {
			key: result.key ?? data.key,
			documentId: result.documentId ?? null,
			updatedAt: result.updatedAt ?? null,
		};
	});
