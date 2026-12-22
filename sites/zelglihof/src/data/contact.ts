import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import {
	type ContactInput,
	contactSchema,
} from "@oliumbi/zelglihof-data/forms";
import { createServerFn } from "@tanstack/react-start";
import { inquiryResponseSchema, parsePlatform } from "./platform";

export const sendContactInquiry = createServerFn({ method: "POST" })
	.validator(contactSchema)
	.handler(({ data }) => saveContactInquiry(data));

async function saveContactInquiry(input: ContactInput) {
	const result = await dataOf(
		platformPublic().POST("/api/v1/public/zelglihof/inquiries", {
			body: input,
		}),
	);
	const response = parsePlatform(inquiryResponseSchema, result);
	return { outcome: "accepted" as const, reference: response.reference };
}
