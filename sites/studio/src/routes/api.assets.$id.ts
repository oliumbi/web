import { idSchema, siteSchema, toAppError } from "@oliumbi/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { requireActor } from "../server/auth.server";
import { platformForRequest } from "../server/platform.server";

export const Route = createFileRoute("/api/assets/$id")({
	server: {
		handlers: {
			GET: async ({ params, request }) => {
				try {
					const search = new URL(request.url).searchParams;
					const site = siteSchema.parse(search.get("site"));
					const kind = z
						.enum(["images", "documents"])
						.parse(search.get("kind") ?? "images");
					await requireActor(site);
					const id = idSchema.parse(params.id);
					const client = platformForRequest();
					const result =
						kind === "images"
							? await client.GET("/api/v1/studio/assets/images/{id}/content", {
									params: { path: { id }, query: { site, size: "sm" } },
									parseAs: "stream",
								})
							: await client.GET(
									"/api/v1/studio/assets/documents/{id}/content",
									{
										params: { path: { id }, query: { site } },
										parseAs: "stream",
									},
								);
					return new Response(result.data ?? null, {
						status: result.response.status,
						headers: {
							"Content-Type":
								result.response.headers.get("Content-Type") ??
								"application/octet-stream",
							"Content-Disposition":
								result.response.headers.get("Content-Disposition") ?? "inline",
							"Cache-Control": "private, no-store",
							"X-Content-Type-Options": "nosniff",
						},
					});
				} catch (error) {
					const failure = toAppError(error);
					const status =
						failure.code === "unauthorized"
							? 401
							: failure.code === "forbidden"
								? 403
								: failure.code === "not-found"
									? 404
									: failure.code === "validation"
										? 400
										: 502;
					return new Response(null, { status });
				}
			},
		},
	},
});
