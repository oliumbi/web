import { dataOf } from "@oliumbi/platform-client/server";
import { createServerFn } from "@tanstack/react-start";
import { accountFromPlatform } from "../model/accounts";
import { profilePasswordSchema, profileSchema } from "../model/profile";
import { clearSessionCookie } from "./auth.server";
import { identity } from "./identity.server";
import { platformForRequest } from "./platform.server";
import { authenticatedAuthorization } from "./studio-authorization";

export const getProfile = createServerFn({ method: "GET" })
	.middleware([authenticatedAuthorization()])
	.handler(async () => {
		const account = await dataOf(
			platformForRequest().GET("/api/v1/account/profile"),
		);
		return accountFromPlatform(account);
	});

export const updateProfile = createServerFn({ method: "POST" })
	.middleware([authenticatedAuthorization()])
	.validator(profileSchema)
	.handler(async ({ data }) => {
		const account = await dataOf(
			platformForRequest().PUT("/api/v1/account/profile", { body: data }),
		);
		return accountFromPlatform(account);
	});

export const changeProfilePassword = createServerFn({ method: "POST" })
	.middleware([authenticatedAuthorization()])
	.validator(profilePasswordSchema)
	.handler(async ({ data }) => {
		await identity.changeOwnPassword(data.password);
		clearSessionCookie();
	});
