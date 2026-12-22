import { z } from "zod";
import type { SiteId } from "./validation";

/*
 * The event catalog shared by the site services that raise notifications and
 * Studio, which stores preferences and shows the inbox. An event id is
 * `<site>.<event>`; the site prefix is also the permission scope because only
 * accounts with access to that site (studio.admin or `<site>.manage`) are
 * recipients. Event names stay stable once delivered rows exist.
 */
export const notificationEvents = [
	"zelglihof.inquiry",
	"zelglihof.reservation",
	"unclet.inquiry",
	"jublawoma.donation",
] as const;

export const notificationEventSchema = z.enum(notificationEvents);
export type NotificationEvent = z.infer<typeof notificationEventSchema>;

export function notificationEventSite(event: NotificationEvent): SiteId {
	return event.split(".")[0] as SiteId;
}
