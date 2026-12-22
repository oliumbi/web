import { idSchema } from "@oliumbi/contracts";
import { z } from "zod";
import { type PublicImageSize, publicImageSizes } from "./sizes";

const REQUEST_TIMEOUT_MS = 10_000;
const META_REQUEST_TIMEOUT_MS = 2_000;
const META_BATCH_SIZE = 100;

function platformBaseUrl() {
	return process.env.PLATFORM_URL ?? "http://localhost:8080";
}

function imageUrl(baseUrl: string, id: string, size: PublicImageSize = "xl") {
	return new URL(
		`/api/v1/public/assets/images/${encodeURIComponent(id)}?size=${size}`,
		baseUrl,
	).href;
}

export async function proxyPublicImage(request: Request, id: string) {
	const parsedId = idSchema.safeParse(id);
	if (!parsedId.success) return new Response(null, { status: 400 });
	const requestedSize = new URL(request.url).searchParams.get("size");
	const size = publicImageSizes.find((size) => size === requestedSize) ?? "xl";
	const requestHeaders = new Headers();
	const validator = request.headers.get("If-None-Match");
	if (validator) requestHeaders.set("If-None-Match", validator);
	let response: Response;
	try {
		response = await fetch(imageUrl(platformBaseUrl(), parsedId.data, size), {
			headers: requestHeaders,
			signal: AbortSignal.any([
				request.signal,
				AbortSignal.timeout(REQUEST_TIMEOUT_MS),
			]),
		});
	} catch {
		return new Response(null, { status: 503 });
	}
	const headers = new Headers({ "X-Content-Type-Options": "nosniff" });
	for (const name of ["Content-Type", "Cache-Control", "ETag"]) {
		const value = response.headers.get(name);
		if (value) headers.set(name, value);
	}
	if (response.status === 304)
		return new Response(null, { status: 304, headers });
	if (!response.ok) {
		await response.body?.cancel();
		return new Response(null, { status: response.status, headers });
	}
	return new Response(response.body, { status: response.status, headers });
}

const metaSchema = z.array(z.object({ id: idSchema, alt: z.string() }));

/*
 * Canonical alt text for the images a page is about to render, fetched from
 * the assets service's public metadata endpoint in bounded batches. Any
 * failure degrades to an empty map so callers keep their record-title
 * fallback instead of failing the page.
 */
export async function fetchPublicImageAlts(
	ids: readonly (string | null | undefined)[],
): Promise<Map<string, string>> {
	const unique = [
		...new Set(
			ids.filter(
				(id): id is string =>
					typeof id === "string" && idSchema.safeParse(id).success,
			),
		),
	];
	const alts = new Map<string, string>();
	const baseUrl = platformBaseUrl();
	const batches: string[][] = [];
	for (let offset = 0; offset < unique.length; offset += META_BATCH_SIZE) {
		batches.push(unique.slice(offset, offset + META_BATCH_SIZE));
	}
	// Batches run together with a short timeout: an unavailable assets service
	// must not stack 10-second waits in front of server-rendered pages.
	await Promise.all(
		batches.map(async (batch) => {
			const url = new URL("/api/v1/public/assets/image-meta", baseUrl);
			for (const id of batch) url.searchParams.append("ids", id);
			try {
				const response = await fetch(url, {
					signal: AbortSignal.timeout(META_REQUEST_TIMEOUT_MS),
				});
				if (!response.ok) return;
				const parsed = metaSchema.safeParse(await response.json());
				if (parsed.success) {
					for (const entry of parsed.data) alts.set(entry.id, entry.alt);
				}
			} catch {
				// The page still renders with titles as alt text.
			}
		}),
	);
	return alts;
}

/** The asset's own alt text when present, otherwise the caller's fallback. */
export function imageAlt(
	alts: ReadonlyMap<string, string>,
	id: string | null | undefined,
	fallback = "",
): string {
	if (!id) return fallback;
	const alt = alts.get(id)?.trim();
	return alt ? alt : fallback;
}
