import { AppError } from "@oliumbi/contracts";
import {
	createPlatformClient,
	forwardedClientAddress,
	type PlatformClient,
} from "./index";

const RAW_TIMEOUT_MS = 10_000;

export function platformBaseUrl() {
	return process.env.PLATFORM_URL ?? "http://localhost:8080";
}

async function requestClientAddress() {
	try {
		// Loaded lazily so non-request consumers (tests/server jobs) can import
		// this module without evaluating the TanStack request context.
		const { getRequestHeader } = await import("@tanstack/react-start/server");
		return forwardedClientAddress(getRequestHeader("x-forwarded-for"));
	} catch {
		// Server functions invoked outside a request context (startup/tests)
		// simply omit the forwarded client identity.
		return null;
	}
}

/** Server-side platform client; public calls pass no token. */
export function platform(token?: string | null): PlatformClient {
	return createPlatformClient({
		baseUrl: platformBaseUrl,
		token: () => token ?? undefined,
		clientAddress: requestClientAddress,
		timeoutMs: Number(process.env.PLATFORM_TIMEOUT_MS ?? 5000),
	});
}

export function platformPublic(): PlatformClient {
	return platform();
}

/** Unwraps an openapi-fetch response; errors already arrive as AppError. */
export async function dataOf<T>(
	result: Promise<{ data?: T; response: Response }>,
): Promise<T> {
	const { data, response } = await result;
	if (data === undefined) {
		if (response.status === 204) return undefined as T;
		throw new AppError("internal", "Platform returned an unexpected response");
	}
	return data;
}

function copyProxyHeaders(response: Response) {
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
	return headers;
}

/**
 * Same-origin proxy for platform asset/document content. Browser traffic stays
 * on the web origin while platform owns visibility, bytes and cache headers.
 */
export async function proxyPlatformContent(
	request: Request,
	path: string,
): Promise<Response> {
	const headers = new Headers();
	const validator = request.headers.get("If-None-Match");
	if (validator) headers.set("If-None-Match", validator);
	let response: Response;
	try {
		response = await fetch(new URL(path, platformBaseUrl()), {
			headers,
			signal: AbortSignal.any([
				request.signal,
				AbortSignal.timeout(RAW_TIMEOUT_MS),
			]),
		});
	} catch {
		return new Response(null, { status: 503 });
	}
	const responseHeaders = copyProxyHeaders(response);
	if (response.status === 304)
		return new Response(null, { status: 304, headers: responseHeaders });
	if (!response.ok) {
		await response.body?.cancel();
		return new Response(null, {
			status: response.status,
			headers: responseHeaders,
		});
	}
	return new Response(response.body, {
		status: response.status,
		headers: responseHeaders,
	});
}
