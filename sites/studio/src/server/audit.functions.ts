import { siteIds } from "@oliumbi/contracts";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "./platform.server";
import { studioAuthorization } from "./studio-authorization";

// "studio" is the scope for account-level events; the public sites keep their
// SiteId values. Admin-only either way: a site role cannot read the trail.
const auditScopeSchema = z.union([z.enum(siteIds), z.literal("studio")]);

export interface AuditEvent {
	id: string;
	createdAt: string;
	site: string | null;
	actorName: string;
	action: string;
	entity: string;
	entityId: string | null;
	summary: string | null;
}

export const listAudit = createServerFn({ method: "GET" })
	.middleware([studioAuthorization()])
	.validator(z.object({ site: auditScopeSchema.nullable() }))
	.handler(async ({ data }) => {
		const events = await dataOf(
			platformForRequest().GET("/api/v1/studio/audit", {
				params: { query: { site: data.site ?? undefined, limit: 200 } },
			}),
		);
		return events.map(
			(event): AuditEvent => ({
				id: event.id ?? "",
				createdAt: event.createdAt ?? "",
				site: event.site ?? null,
				actorName: event.actorName ?? "",
				action: event.action ?? "",
				entity: event.entity ?? "",
				entityId: event.entityId ?? null,
				summary: event.summary ?? null,
			}),
		);
	});
