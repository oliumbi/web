// Same-origin check for non-GET route handlers (plain route handlers are not
// covered by TanStack's server-function CSRF middleware). Browsers send at
// least one of Sec-Fetch-Site, Origin or Referer; requests with none of them
// are rejected by default.
export function isSameOriginRequest(request: Request): boolean {
	const fetchSite = request.headers.get("Sec-Fetch-Site");
	if (fetchSite !== null) return fetchSite === "same-origin";
	let requestOrigin: string;
	try {
		requestOrigin = new URL(request.url).origin;
	} catch {
		return false;
	}
	const origin = request.headers.get("Origin");
	if (origin !== null) return origin === requestOrigin;
	const referer = request.headers.get("Referer");
	if (referer === null) return false;
	try {
		return new URL(referer).origin === requestOrigin;
	} catch {
		return false;
	}
}
