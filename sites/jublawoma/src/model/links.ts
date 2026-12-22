import { documentSlotUrl } from "@oliumbi/jublawoma-data/document-slot";

// Every document and contact target the site renders, defined once. Documents
// are stable website slots resolved server-side to immutable asset rows, so a
// replacement uploaded in Studio changes the target without changing the URL.
export const registrationFormPdf = documentSlotUrl("join-registration");
export const calendarPdf = documentSlotUrl("events-calendar");
export const privacyPolicyPdf = documentSlotUrl("privacy-policy");
export const contactEmail = "scharleitung@jublawoma.ch";
export const contactMailto = `mailto:${contactEmail}`;
export const instagramUrl = "https://www.instagram.com/jubla_woma/";
// Canonical origin (also in public/sitemap.xml); social preview images must be
// absolute URLs, so relative asset paths are joined onto it.
export const siteOrigin = "https://jublawoma.ch";

export function absoluteUrl(path: string): string {
	return new URL(path, siteOrigin).href;
}
