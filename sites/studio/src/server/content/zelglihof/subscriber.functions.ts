import { pageSchema } from "@oliumbi/contracts";
import type { components } from "@oliumbi/platform-client";
import { dataOf } from "@oliumbi/platform-client/server";
import {
	type Subscriber,
	subscriberKeySchema,
} from "@oliumbi/zelglihof-data/content/subscriber";
import { createServerFn } from "@tanstack/react-start";
import { platformForRequest } from "../../platform.server";
import { studioAuthorization } from "../../studio-authorization";
import { nullable, pagedNumberQuery } from "../mapping";

type SubscriberDto = components["schemas"]["SubscriberResponse"];

function subscriberFromDto(dto: SubscriberDto): Subscriber {
	return {
		id: dto.id ?? "",
		email: dto.email ?? "",
		status: (dto.status ?? "pending") as Subscriber["status"],
		requestedAt: dto.requestedAt ?? "",
		confirmedAt: nullable(dto.confirmedAt),
		unsubscribedAt: nullable(dto.unsubscribedAt),
		createdAt: dto.createdAt ?? "",
		updatedAt: dto.updatedAt ?? "",
	};
}

export const listSubscribers = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(pageSchema)
	.handler(async ({ data }) => {
		const page = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/subscribers", {
				params: { query: pagedNumberQuery(data) },
			}),
		);
		return {
			items: (page.items ?? []).map(subscriberFromDto),
			nextPage: page.nextPage ?? null,
		};
	});

export const getSubscriber = createServerFn({ method: "GET" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(subscriberKeySchema)
	.handler(async ({ data }) => {
		const dto = await dataOf(
			platformForRequest().GET("/api/v1/studio/zelglihof/subscribers/{id}", {
				params: { path: { id: data.id } },
			}),
		);
		return subscriberFromDto(dto);
	});

export const deleteSubscriber = createServerFn({ method: "POST" })
	.middleware([studioAuthorization("zelglihof")])
	.validator(subscriberKeySchema)
	.handler(async ({ data }) => {
		await dataOf(
			platformForRequest().DELETE("/api/v1/studio/zelglihof/subscribers/{id}", {
				params: { path: { id: data.id } },
			}),
		);
	});
