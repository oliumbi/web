import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

// Explicit same-origin protection: TanStack validates server functions, and
// Studio's plain POST route handlers are validated as well.
const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) =>
		ctx.handlerType === "serverFn" || ctx.request.method !== "GET",
});

export const startInstance = createStart(() => ({
	requestMiddleware: [csrfMiddleware],
}));
