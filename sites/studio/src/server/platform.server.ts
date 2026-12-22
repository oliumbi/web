import { platform } from "@oliumbi/platform-client/server";
import { getRequestHeader } from "@tanstack/react-start/server";
import { readSessionToken } from "./session";

const secure = process.env.STUDIO_SECURE_COOKIES === "true";

export function requestSessionToken(): string | null {
	return readSessionToken(getRequestHeader("cookie") ?? null, secure);
}

export function platformForRequest() {
	return platform(requestSessionToken());
}

export function platformForToken(token: string | null | undefined) {
	return platform(token);
}

export interface Paged<T> {
	content: T[];
	page?: {
		size?: number;
		number?: number;
		totalElements?: number;
		totalPages?: number;
	};
}

/** Maps Spring Data's PagedModel onto the web's existing page shape. */
export function fromPaged<T>(page: Paged<T>) {
	const number = page.page?.number ?? 0;
	const totalPages = page.page?.totalPages ?? 0;
	return {
		items: page.content,
		nextPage: number + 1 < totalPages ? number + 1 : null,
	};
}
