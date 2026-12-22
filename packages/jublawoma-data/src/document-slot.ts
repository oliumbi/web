import { z } from "zod";

export const documentSlotKeys = [
	"join-registration",
	"events-calendar",
	"privacy-policy",
] as const;
export const documentSlotKeySchema = z.enum(documentSlotKeys);
export type DocumentSlotKey = z.infer<typeof documentSlotKeySchema>;

/** Public path of a stable website slot; the linked document can change. */
export function documentSlotUrl(key: DocumentSlotKey) {
	return `/dokumente/${key}`;
}
