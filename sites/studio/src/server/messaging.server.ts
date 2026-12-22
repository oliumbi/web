import { AppError } from "@oliumbi/contracts";
import type { Schemas } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import type { Message, MessageAttempt, MessageDetail } from "../model/messages";
import { fromPaged, platformForRequest } from "./platform.server";

const pageableQuery = { object: { style: "form" as const, explode: true } };

function messageFromPlatform(
	message: Schemas["MessageResponse"] | undefined,
): Message {
	if (!message)
		throw new AppError("internal", "Platform returned an unexpected response");
	return {
		id: message.id ?? "",
		queueId: message.queueId ?? "",
		site: message.site ?? "",
		type: message.type ?? "",
		mailbox: message.mailbox ?? "",
		correlationId: message.correlationId ?? null,
		sender: message.sender ?? "",
		recipient: message.recipient ?? "",
		replyTo: message.replyTo ?? null,
		subject: message.subject ?? "",
		status: message.status ?? "",
		attemptCount: message.attemptCount ?? 0,
		availableAt: message.availableAt ?? null,
		lockedAt: message.lockedAt ?? null,
		requestedAt: message.requestedAt ?? "",
		finishedAt: message.finishedAt ?? null,
		createdAt: message.createdAt ?? "",
		updatedAt: message.updatedAt ?? "",
	};
}

function attemptFromPlatform(
	attempt: Schemas["MessageAttemptResponse"],
): MessageAttempt {
	return {
		attemptNumber: attempt.attemptNumber ?? 0,
		outcome: attempt.outcome ?? null,
		detail: attempt.detail
			? {
					code: attempt.detail.code ?? "",
					message: attempt.detail.message ?? "",
				}
			: null,
		startedAt: attempt.startedAt ?? "",
		finishedAt: attempt.finishedAt ?? null,
		createdAt: attempt.createdAt ?? "",
		updatedAt: attempt.updatedAt ?? "",
	};
}

export const messaging = {
	async list(
		page: number,
		size: number,
		status?: string,
		correlationId?: string,
	): Promise<{ items: Message[]; nextPage: number | null }> {
		const result = await dataOf(
			platformForRequest().GET("/api/v1/studio/messages", {
				params: {
					query: {
						status,
						correlationId,
						pageable: { page, size },
					},
				},
				querySerializer: pageableQuery,
			}),
		);
		const paged = fromPaged(result);
		return {
			items: paged.items.map(messageFromPlatform),
			nextPage: paged.nextPage,
		};
	},
	async get(id: string): Promise<MessageDetail> {
		const detail = await dataOf(
			platformForRequest().GET("/api/v1/studio/messages/{id}", {
				params: { path: { id } },
			}),
		);
		return {
			message: messageFromPlatform(detail.message),
			attempts: (detail.attempts ?? []).map(attemptFromPlatform),
		};
	},
	async summary(correlationId: string) {
		const summary = await dataOf(
			platformForRequest().GET("/api/v1/studio/messages/summary", {
				params: { query: { correlationId } },
			}),
		);
		return {
			pending: summary.pending ?? 0,
			processing: summary.processing ?? 0,
			sent: summary.sent ?? 0,
			failed: summary.failed ?? 0,
		};
	},
};
