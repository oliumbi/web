import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

// Explicit same-origin protection for all server functions.
const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
	requestMiddleware: [csrfMiddleware],
}));
