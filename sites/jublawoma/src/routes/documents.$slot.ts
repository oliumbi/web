import { documentSlotKeySchema } from "@oliumbi/jublawoma-data/document-slot";
import { proxyPlatformContent } from "@oliumbi/platform-client/server";
import { createFileRoute } from "@tanstack/react-router";

const legacyDocuments: Record<string, string> = {
	"join-registration": "/assets/documents/Anmeldung-Jubla-Woma.pdf",
	"events-calendar": "/assets/documents/Jahreskalender-Jubla-Woma.pdf",
	"privacy-policy":
		"/assets/documents/Datenschutzerkl%C3%A4rung-Jubla-Woma.pdf",
};

export const Route = createFileRoute("/documents/$slot")({
	server: {
		handlers: {
			GET: async ({ params, request }) => {
				const parsed = documentSlotKeySchema.safeParse(params.slot);
				if (!parsed.success) return new Response(null, { status: 404 });
				const response = await proxyPlatformContent(
					request,
					`/api/v1/public/jublawoma/documents/${encodeURIComponent(parsed.data)}`,
				);
				if (response.status === 404) {
					const legacy = legacyDocuments[parsed.data];
					return legacy
						? new Response(null, {
								status: 302,
								headers: { Location: legacy },
							})
						: new Response(null, { status: 404 });
				}
				if (response.status === 410) {
					// Assigned slot whose document is hidden/deleted: legacy stayed 404
					// instead of redirecting to the bundled static fallback.
					return new Response(null, { status: 404 });
				}
				return response;
			},
		},
	},
});
