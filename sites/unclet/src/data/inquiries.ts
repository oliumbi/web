import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import {
	type InquirySubmissionInput,
	inquirySchema,
} from "@oliumbi/unclet-data/forms";
import { createServerFn } from "@tanstack/react-start";

export const sendInquiry = createServerFn({ method: "POST" })
	.validator(inquirySchema)
	.handler(({ data }) => saveInquiry(data));

async function saveInquiry(input: InquirySubmissionInput) {
	const result = await dataOf(
		platformPublic().POST("/api/v1/public/unclet/inquiries", {
			body: input,
		}),
	);
	return { outcome: "accepted" as const, reference: result.reference ?? "" };
}
