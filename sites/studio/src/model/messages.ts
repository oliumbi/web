import { pageSchema } from "@oliumbi/contracts";
import { z } from "zod";

export const messageListSchema = pageSchema.extend({
	filter: z.enum(["all", "failed"]).default("all"),
	correlationId: z.uuid().optional(),
});

export type MessageFilter = z.infer<typeof messageListSchema>["filter"];

export interface Message {
	id: string;
	queueId: string;
	site: string;
	type: string;
	mailbox: string;
	correlationId: string | null;
	sender: string;
	recipient: string;
	replyTo: string | null;
	subject: string;
	status: string;
	attemptCount: number;
	availableAt: string | null;
	lockedAt: string | null;
	requestedAt: string;
	finishedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface MessageAttempt {
	attemptNumber: number;
	outcome: string | null;
	detail: { code: string; message: string } | null;
	startedAt: string;
	finishedAt: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface MessageDetail {
	message: Message;
	attempts: MessageAttempt[];
}
