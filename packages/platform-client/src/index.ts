import { AppError, type ErrorCode } from "@oliumbi/contracts";
import createClient, { type Middleware } from "openapi-fetch";
import type { components, paths } from "./schema";
import { validatePlatformResponse } from "./validate";

export type { components, paths } from "./schema";

export type Schemas = components["schemas"];
export type Actor = Schemas["ActorResponse"];
export type Session = Schemas["SessionCreateResponse"];

export interface ErrorEnvelope {
	error: {
		code: string;
		message: string;
		requestId: string;
		fields: { path: string; code: string; params: Record<string, unknown> }[];
		details: Record<string, unknown>;
	};
}

export interface PlatformClientOptions {
	baseUrl: () => string;
	token?: () => string | null | undefined;
	clientAddress?: () =>
		| string
		| null
		| undefined
		| Promise<string | null | undefined>;
	timeoutMs?: number;
	fetch?: typeof fetch;
}

function hasControlCharacter(value: string) {
	for (const character of value) {
		const code = character.charCodeAt(0);
		if (code <= 31 || code === 127) return true;
	}
	return false;
}

export function validClientAddress(raw: string | null | undefined) {
	const address = raw?.trim();
	if (!address || address.length > 120 || hasControlCharacter(address))
		return null;
	return address;
}

/** First hop address from Caddy's forwarded header; empty when unavailable. */
export function forwardedClientAddress(header: string | null | undefined) {
	if (!header) return null;
	return validClientAddress(header.split(",")[0]);
}

const DEFAULT_TIMEOUT_MS = 10_000;

function codeForStatus(status: number): ErrorCode {
	if (status === 401) return "unauthorized";
	if (status === 403) return "forbidden";
	if (status === 404) return "not-found";
	if (status === 409) return "conflict";
	if (status === 429) return "rate-limited";
	if (status === 502 || status === 503 || status === 504) return "unavailable";
	if (status >= 500) return "internal";
	if (status === 400 || status === 422) return "validation";
	return "internal";
}

function codeForPlatformError(code: string, status: number): ErrorCode {
	if (status === 502 || status === 503 || status === 504) return "unavailable";
	if (status === 429 || code === "rate.limited" || code === "rate_limited")
		return "rate-limited";
	if (code === "auth.unauthorized") return "unauthorized";
	if (code === "auth.forbidden") return "forbidden";
	if (code === "resource.not_found" || code === "identity.not_found")
		return "not-found";
	if (
		code === "resource.conflict" ||
		code === "identity.conflict" ||
		code === "conflict.stale" ||
		code === "asset.in_use"
	)
		return "conflict";
	if (code === "validation.failed") return "validation";
	if (code === "internal.unexpected") return "internal";
	return codeForStatus(status);
}

async function parseError(response: Response): Promise<AppError> {
	let envelope: ErrorEnvelope | null = null;
	try {
		const body = (await response.json()) as ErrorEnvelope;
		if (body && typeof body === "object" && "error" in body) envelope = body;
	} catch {
		// A non-JSON failure is classified by status alone.
	}
	const error = envelope?.error;
	const status = response.status;
	const code = error
		? codeForPlatformError(error.code, status)
		: codeForStatus(status);
	return new AppError(code, error?.message ?? `Platform returned ${status}`, {
		errorId: error?.requestId ?? null,
		detail: error?.code ?? null,
		fields: error?.fields?.map((field) => ({
			field: field.path,
			message: field.code,
		})),
	});
}

/**
 * Typed client for the checked-in platform OpenAPI contract. All browser
 * traffic stays on TanStack; only server functions call this client.
 */
export function createPlatformClient(options: PlatformClientOptions) {
	const fetchImpl = options.fetch ?? fetch;
	const auth: Middleware = {
		onRequest({ request }) {
			const token = options.token?.();
			if (token) request.headers.set("Authorization", `Bearer ${token}`);
			return request;
		},
	};
	const clientAddress: Middleware = {
		async onRequest({ request }) {
			const address = validClientAddress(await options.clientAddress?.());
			if (address) request.headers.set("X-Forwarded-For", address);
			return request;
		},
	};
	const errors: Middleware = {
		async onResponse({ response }) {
			if (!response.ok) throw await parseError(response);
			return response;
		},
	};
	const validation: Middleware = {
		async onResponse({ request, response, schemaPath }) {
			const contentType = response.headers.get("content-type") ?? "";
			if (!contentType.toLowerCase().includes("json")) return response;
			const contentLength = response.headers.get("content-length");
			if (response.status === 204 || contentLength === "0") return response;
			const text = await response.clone().text();
			if (!text.trim()) return response;
			let body: unknown;
			try {
				body = JSON.parse(text);
			} catch {
				throw new AppError(
					"internal",
					"Platform returned an unexpected response",
					{
						detail: "response.invalid-json",
					},
				);
			}
			const problems = validatePlatformResponse(
				request.method,
				schemaPath,
				response.status,
				body,
			);
			if (problems.length) {
				throw new AppError(
					"internal",
					"Platform returned an unexpected response",
					{
						detail: `response.validation: ${problems[0]}`,
					},
				);
			}
			return response;
		},
	};
	const client = createClient<paths>({
		baseUrl: options.baseUrl(),
		fetch: async (request: Request) => {
			const timeoutSignal = AbortSignal.timeout(
				options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
			);
			const signal = AbortSignal.any([request.signal, timeoutSignal]);
			try {
				return await fetchImpl(new Request(request, { signal }));
			} catch (error) {
				if (error instanceof AppError) throw error;
				throw new AppError("unavailable", "Platform is unavailable", {
					cause: error,
				});
			}
		},
	});
	client.use(auth, clientAddress, validation, errors);
	return client;
}

export type PlatformClient = ReturnType<typeof createPlatformClient>;
