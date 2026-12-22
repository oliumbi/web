export const studioTimeZone = "Europe/Zurich";

const dateFormatter = new Intl.DateTimeFormat("de-CH", {
	dateStyle: "medium",
	timeZone: studioTimeZone,
});
const timestampFormatter = new Intl.DateTimeFormat("de-CH", {
	dateStyle: "medium",
	timeStyle: "short",
	timeZone: studioTimeZone,
});
const shortDateFormatter = new Intl.DateTimeFormat("de-CH", {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
});
const numberFormatter = new Intl.NumberFormat("de-CH");

export function formatDate(value: string | null) {
	return value ? dateFormatter.format(new Date(`${value}T12:00:00Z`)) : "—";
}

export function formatShortDate(value: string) {
	return shortDateFormatter.format(new Date(`${value}T12:00:00Z`));
}

export function formatNumber(value: number) {
	return numberFormatter.format(value);
}

export function formatTimestamp(value: string | null) {
	return value ? timestampFormatter.format(new Date(value)) : "—";
}
