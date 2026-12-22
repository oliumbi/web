import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import {
	confirmationResponseSchema,
	parsePlatform,
	subscriptionResponseSchema,
	unsubscribeResponseSchema,
} from "./platform";

export const requestNewsletter = async (email: string, website?: string) => {
	const result = await dataOf(
		platformPublic().POST("/api/v1/public/zelglihof/newsletter/subscriptions", {
			body: { email, website },
		}),
	);
	return parsePlatform(subscriptionResponseSchema, result);
};

export const confirmNewsletter = async (token: string) => {
	const result = await dataOf(
		platformPublic().POST(
			"/api/v1/public/zelglihof/newsletter/confirmations/{token}",
			{ params: { path: { token } } },
		),
	);
	return parsePlatform(confirmationResponseSchema, result);
};

export const unsubscribeNewsletter = async (token: string) => {
	const result = await dataOf(
		platformPublic().POST(
			"/api/v1/public/zelglihof/newsletter/unsubscribes/{token}",
			{ params: { path: { token } } },
		),
	);
	return parsePlatform(unsubscribeResponseSchema, result);
};
