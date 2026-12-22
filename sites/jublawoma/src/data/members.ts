import type { Schemas } from "@oliumbi/platform-client";
import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import type { PublicMember } from "../model/content";
import { imageFromPlatform } from "./images";

function memberFromSummary(record: Schemas["MemberSummary"]): PublicMember {
	const name = record.name ?? "";
	return {
		id: record.id ?? "",
		name,
		groupName: record.groupName ?? "",
		leadership: record.leadership ?? false,
		image: imageFromPlatform(record.image, name),
	};
}

async function fetchMembers(): Promise<PublicMember[]> {
	const data = await dataOf(
		platformPublic().GET("/api/v1/public/jublawoma/members"),
	);
	return (data.items ?? []).map(memberFromSummary);
}

export const getLeadership = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicMember[]> => {
		const members = await fetchMembers();
		return members.filter((member) => member.leadership);
	},
);

// The roster stays one bounded read: About needs the total for its collapsed
// list and a club has tens of members, so paging would only add complexity.
export const getMembers = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicMember[]> => fetchMembers(),
);
