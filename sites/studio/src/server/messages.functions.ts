import { idSchema } from "@oliumbi/contracts";
import { createServerFn } from "@tanstack/react-start";
import { messageListSchema } from "../model/messages";
import { messaging } from "./messaging.server";
import { studioAuthorization } from "./studio-authorization";

export const listMessages = createServerFn({ method: "GET" })
	.middleware([studioAuthorization()])
	.validator(messageListSchema)
	.handler(async ({ data }) => {
		return messaging.list(
			data.page,
			data.size,
			data.filter === "failed" ? "FAILED" : undefined,
			data.correlationId,
		);
	});
export const getMessage = createServerFn({ method: "GET" })
	.middleware([studioAuthorization()])
	.validator(idSchema)
	.handler(async ({ data }) => {
		return messaging.get(data);
	});
