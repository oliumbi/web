import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { platformForRequest, platformForToken } from "./platform.server";

/**
 * Adapter over the platform identity/account API. It keeps the call sites in
 * Studio server functions focused on use cases while platform owns sessions,
 * password policy, permissions and account persistence.
 */
export const identity = {
	createSession(name: string, password: string) {
		return dataOf(
			platformPublic().POST("/api/v1/auth/sessions", {
				body: { name, password },
			}),
		);
	},
	validateSession(token: string) {
		return dataOf(
			platformForToken(token).GET("/api/v1/auth/session", {
				headers: { Authorization: `Bearer ${token}` },
			}),
		);
	},
	revokeSession(token: string) {
		return platformForToken(token)
			.DELETE("/api/v1/auth/session", {
				headers: { Authorization: `Bearer ${token}` },
			})
			.then(() => undefined);
	},
	listAccounts() {
		return dataOf(
			platformForRequest().GET("/api/v1/studio/accounts", {
				params: { query: { pageable: { size: 100 } } },
				querySerializer: { object: { style: "form", explode: true } },
			}),
		).then((page) => page.content ?? []);
	},
	getAccount(id: string) {
		return dataOf(
			platformForRequest().GET("/api/v1/studio/accounts/{accountId}", {
				params: { path: { accountId: id } },
			}),
		);
	},
	createAccount(input: { name: string; email: string; password: string }) {
		return dataOf(
			platformForRequest().POST("/api/v1/studio/accounts", { body: input }),
		);
	},
	updateProfile(id: string, input: { name: string; email: string }) {
		void id;
		return dataOf(
			platformForRequest().PUT("/api/v1/account/profile", { body: input }),
		);
	},
	updateAccount(
		id: string,
		input: { name: string; email: string; enabled: boolean },
	) {
		return dataOf(
			platformForRequest().PUT("/api/v1/studio/accounts/{accountId}", {
				params: { path: { accountId: id } },
				body: input,
			}),
		);
	},
	deleteAccount(id: string) {
		return platformForRequest()
			.DELETE("/api/v1/studio/accounts/{accountId}", {
				params: { path: { accountId: id } },
			})
			.then(() => undefined);
	},
	changePassword(id: string, password: string) {
		return platformForRequest()
			.PUT("/api/v1/studio/accounts/{accountId}/password", {
				params: { path: { accountId: id } },
				body: { password },
			})
			.then(() => undefined);
	},
	changeOwnPassword(password: string) {
		return platformForRequest()
			.PUT("/api/v1/account/password", { body: { password } })
			.then(() => undefined);
	},
	grantPermission(id: string, permission: string) {
		return platformForRequest()
			.PUT("/api/v1/studio/accounts/{accountId}/permissions", {
				params: { path: { accountId: id } },
				body: { permission },
			})
			.then(() => undefined);
	},
	revokePermission(id: string, permission: string) {
		return platformForRequest()
			.DELETE("/api/v1/studio/accounts/{accountId}/permissions", {
				params: { path: { accountId: id } },
				body: { permission },
			})
			.then(() => undefined);
	},
};
