import {
	emailSchema,
	idSchema,
	mapErrors,
	timestampSchema,
} from "@oliumbi/contracts";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "./platform.server";
import { studioAuthorization } from "./studio-authorization";

export type CampaignSendResult =
	| { outcome: "queued"; count: number; savedAt: string }
	| { outcome: "stale-draft" }
	| { outcome: "too-large"; count: number; limit: number };

export const sendCampaign = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ id: idSchema, updatedAt: timestampSchema }))
	.handler(async ({ data }) => {
		// One boundary: typed outcomes (queued / stale-draft) leave as clean
		// values, failures as the typed model's clean messages.
		return mapErrors(async (): Promise<CampaignSendResult> => {
			const result = await dataOf(
				platformForRequest().POST(
					"/api/v1/studio/zelglihof/campaigns/{id}/send",
					{
						params: { path: { id: data.id } },
						body: { updatedAt: data.updatedAt },
					},
				),
			);
			if (result.outcome === "stale-draft") return { outcome: "stale-draft" };
			if (result.outcome === "too-large")
				return {
					outcome: "too-large",
					count: result.count ?? 0,
					limit: result.limit ?? 0,
				};
			return {
				outcome: "queued",
				count: result.count ?? 0,
				savedAt: result.savedAt ?? "",
			};
		});
	});

// A test goes to the actor's own account address: it exercises the saved
// campaign and the rendered frame without touching the subscriber list.
export const sendCampaignTest = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ id: idSchema }))
	.handler(async ({ data }) => {
		return mapErrors(async () => {
			const result = await dataOf(
				platformForRequest().POST(
					"/api/v1/studio/zelglihof/campaigns/{id}/test",
					{ params: { path: { id: data.id } } },
				),
			);
			return { outcome: result.outcome ?? "queued" };
		});
	});

export const getCampaignDelivery = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ id: idSchema }))
	.handler(async ({ data }) => {
		const result = await dataOf(
			platformForRequest().GET(
				"/api/v1/studio/zelglihof/campaigns/{id}/delivery",
				{ params: { path: { id: data.id } } },
			),
		);
		return {
			recipientCount: result.recipientCount ?? 0,
			sent: result.sent ?? 0,
			failed: result.failed ?? 0,
			pending: result.pending ?? 0,
			failedMessages: (result.failedMessages ?? []).map((message) => ({
				id: message.id ?? "",
				recipient: message.recipient ?? "",
				subject: message.subject ?? "",
				attemptCount: message.attemptCount ?? 0,
				finishedAt: message.finishedAt ?? null,
			})),
			canViewMessages: result.canViewMessages ?? false,
		};
	});

export const requestSubscriberConfirmation = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ email: emailSchema }))
	.handler(async ({ data }) => {
		return mapErrors(async () => {
			const result = await dataOf(
				platformForRequest().POST(
					"/api/v1/studio/zelglihof/subscribers/confirmation-requests",
					{ body: { email: data.email } },
				),
			);
			return {
				outcome:
					result.outcome === "suppressed"
						? ("suppressed" as const)
						: ("confirmation-sent" as const),
			};
		});
	});

export const unsubscribeSubscriber = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ id: idSchema }))
	.handler(async ({ data }) => {
		return mapErrors(async () => {
			await dataOf(
				platformForRequest().POST(
					"/api/v1/studio/zelglihof/subscribers/{id}/unsubscribe",
					{ params: { path: { id: data.id } } },
				),
			);
		});
	});

export const correctSubscriberEmail = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(z.object({ id: idSchema, email: emailSchema }))
	.handler(async ({ data }) => {
		// Typed outcome as a clean value: { outcome: "corrected" | "conflict" }.
		return mapErrors(async () => {
			const result = await dataOf(
				platformForRequest().PUT(
					"/api/v1/studio/zelglihof/subscribers/{id}/email",
					{
						params: { path: { id: data.id } },
						body: { email: data.email },
					},
				),
			);
			return {
				outcome:
					result.outcome === "conflict"
						? ("conflict" as const)
						: ("corrected" as const),
			};
		});
	});
