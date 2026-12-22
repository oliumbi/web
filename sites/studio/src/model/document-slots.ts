import { m } from "@oliumbi/i18n/messages";

export function documentSlotLabel(key: string) {
	switch (key) {
		case "join-registration":
			return m.studio_document_slot_join_registration();
		case "events-calendar":
			return m.studio_document_slot_events_calendar();
		case "privacy-policy":
			return m.studio_document_slot_privacy_policy();
		default:
			return key;
	}
}
