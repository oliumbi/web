import {
	idSchema,
	type NotificationEvent,
	notificationEventSchema,
} from "@oliumbi/contracts";
import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { platformForRequest } from "./platform.server";
import { authenticatedAuthorization } from "./studio-authorization";

export interface NotificationItem {
	id: string;
	site: string;
	event: string;
	entity: string;
	entityId: string | null;
	title: string;
	body: string;
	createdAt: string;
	readAt: string | null;
}

export const listNotifications = createServerFn({ method: "GET" })
	.middleware([authenticatedAuthorization()])
	.handler(async () => {
		const result = await dataOf(
			platformForRequest().GET("/api/v1/account/notifications"),
		);
		return (result.items ?? []).map(
			(item): NotificationItem => ({
				id: item.id ?? "",
				site: item.site ?? "",
				event: item.event ?? "",
				entity: item.entity ?? "",
				entityId: item.entityId ?? null,
				title: item.title ?? "",
				body: item.body ?? "",
				createdAt: item.createdAt ?? "",
				readAt: item.readAt ?? null,
			}),
		);
	});

export const getNotificationSummary = createServerFn({ method: "GET" })
	.middleware([authenticatedAuthorization()])
	.handler(async () => {
		const summary = await dataOf(
			platformForRequest().GET("/api/v1/account/notifications/summary"),
		);
		return { unread: summary.unread ?? 0 };
	});

export const markNotificationRead = createServerFn({ method: "POST" })
	.middleware([authenticatedAuthorization()])
	.validator(idSchema)
	.handler(async ({ data }) => {
		await platformForRequest().POST("/api/v1/account/notifications/{id}/read", {
			params: { path: { id: data } },
		});
	});

export const markAllNotificationsRead = createServerFn({ method: "POST" })
	.middleware([authenticatedAuthorization()])
	.handler(async () => {
		await platformForRequest().POST("/api/v1/account/notifications/read-all");
	});

export interface NotificationPreferenceSetting {
	event: NotificationEvent;
	inApp: boolean;
	email: boolean;
}

export const getNotificationPreferences = createServerFn({ method: "GET" })
	.middleware([authenticatedAuthorization()])
	.validator(z.object({ accountId: idSchema }))
	.handler(async ({ data }) => {
		const result = await dataOf(
			platformForRequest().GET("/api/v1/account/notification-preferences", {
				params: { query: { accountId: data.accountId } },
			}),
		);
		const settings = (result.settings ?? []).map(
			(setting): NotificationPreferenceSetting => ({
				event: (setting.event ?? "") as NotificationEvent,
				inApp: setting.inApp ?? true,
				email: setting.email ?? true,
			}),
		);
		return { settings };
	});

export const setNotificationPreference = createServerFn({ method: "POST" })
	.middleware([authenticatedAuthorization()])
	.validator(
		z.object({
			accountId: idSchema,
			event: notificationEventSchema,
			inApp: z.boolean(),
			email: z.boolean(),
		}),
	)
	.handler(async ({ data }) => {
		await platformForRequest().PUT("/api/v1/account/notification-preferences", {
			body: {
				accountId: data.accountId,
				event: data.event,
				inApp: data.inApp,
				email: data.email,
			},
		});
	});
