import { idSchema } from "@oliumbi/contracts";

const REQUEST_TIMEOUT_MS = 10_000;

function platformBaseUrl() {
	return process.env.PLATFORM_URL ?? "http://localhost:8080";
}

/*
 * Proxy a public PDF from platform. The site route resolves a stable
 * document slot to the immutable document id, so browser traffic stays on the
 * site origin while the asset row remains the versioned file.
 */
export async function proxyPublicDocument(request: Request, id: string) {
	const parsedId = idSchema.safeParse(id);
	if (!parsedId.success) return new Response(null, { status: 400 });
	const requestHeaders = new Headers();
	const validator = request.headers.get("If-None-Match");
	if (validator) requestHeaders.set("If-None-Match", validator);
	let response: Response;
	try {
		response = await fetch(
			new URL(
				`/api/v1/public/assets/documents/${encodeURIComponent(parsedId.data)}`,
				platformBaseUrl(),
			),
			{
				headers: requestHeaders,
				signal: AbortSignal.any([
					request.signal,
					AbortSignal.timeout(REQUEST_TIMEOUT_MS),
				]),
			},
		);
	} catch {
		return new Response(null, { status: 503 });
	}
	const headers = new Headers({ "X-Content-Type-Options": "nosniff" });
	for (const name of [
		"Content-Type",
		"Content-Disposition",
		"Cache-Control",
		"ETag",
	]) {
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
