import type { NotificationEvent, SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import type { StudioSectionId } from "./navigation";

/*
 * Presentation and destination for the notification event catalog. Site
 * services own the event ids and the delivered copy; Studio owns where a
 * notification opens and which preferences a user can toggle.
 */

interface NotificationEventDefinition {
	event: NotificationEvent;
	site: SiteId;
	label: () => string;
	description: string;
	section: StudioSectionId;
}

export const notificationEventDefinitions: readonly NotificationEventDefinition[] =
	[
		{
			event: "zelglihof.inquiry",
			site: "zelglihof",
			label: m.studio_notification_event_zelglihof_inquiry,
			description: m.studio_notification_event_zelglihof_inquiry_description(),
			section: "zelglihof.inquiry",
		},
		{
			event: "zelglihof.reservation",
			site: "zelglihof",
			label: m.studio_notification_event_zelglihof_reservation,
			description:
				m.studio_notification_event_zelglihof_reservation_description(),
			section: "zelglihof.product_reservation",
		},
		{
			event: "unclet.inquiry",
			site: "unclet",
			label: m.studio_notification_event_unclet_inquiry,
			description: m.studio_notification_event_unclet_inquiry_description(),
			section: "unclet.inquiry",
		},
		{
			event: "jublawoma.donation",
			site: "jublawoma",
			label: m.studio_notification_event_jublawoma_donation,
			description: m.studio_notification_event_jublawoma_donation_description(),
			section: "jublawoma.donation_commitment",
		},
	];

export function notificationEventDefinition(
	event: string,
): NotificationEventDefinition | undefined {
	return notificationEventDefinitions.find((item) => item.event === event);
}

export function notificationDestination(event: string):
	| {
			site: SiteId;
			section: StudioSectionId;
	  }
	| undefined {
	const definition = notificationEventDefinition(event);
	return definition
		? { site: definition.site, section: definition.section }
		: undefined;
}
