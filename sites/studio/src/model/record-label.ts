// One quiet helper for the human label of a managed record. Content records
// differ per site, but every list and detail header needs the same answer to
// "which record is this?". Common identifying fields are checked in priority
// order; a record without one falls back to the caller's generic label.
const LABEL_KEYS = [
	"title",
	"subject",
	"name",
	"email",
	"filename",
	"description",
] as const;

export function recordLabel(record: unknown): string | null {
	if (!record || typeof record !== "object") return null;
	const fields = record as Record<string, unknown>;
	for (const key of LABEL_KEYS) {
		const value = fields[key];
		if (typeof value !== "string") continue;
		const compact = value.trim().replace(/\s+/g, " ");
		if (!compact) continue;
		return compact.length > 72 ? `${compact.slice(0, 71)}…` : compact;
	}
	return null;
}
