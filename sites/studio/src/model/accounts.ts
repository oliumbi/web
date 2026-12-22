import {
	AppError,
	emailSchema,
	idSchema,
	nameSchema,
} from "@oliumbi/contracts";
import type { Account } from "@oliumbi/identity";
import { passwordSchema } from "@oliumbi/identity/password";
import { z } from "zod";

export { passwordSchema } from "@oliumbi/identity/password";

interface PlatformAccount {
	id?: string;
	name?: string;
	email?: string;
	enabled?: boolean;
	createdAt?: string;
	updatedAt?: string;
}

/** Maps the platform account DTO onto Studio's required account shape. */
export function accountFromPlatform(
	account: PlatformAccount | undefined,
): Account {
	if (!account)
		throw new AppError("internal", "Platform returned an unexpected response");
	return {
		id: account.id ?? "",
		name: account.name ?? "",
		email: account.email ?? "",
		enabled: account.enabled ?? false,
		createdAt: account.createdAt ?? "",
		updatedAt: account.updatedAt ?? "",
	};
}
export const accountSchema = z.object({ name: nameSchema, email: emailSchema });
export const newAccountSchema = accountSchema.extend({
	password: passwordSchema,
});
export const updateAccountSchema = accountSchema.extend({
	id: idSchema,
	enabled: z.boolean(),
});
export const permissionSchema = z.enum([
	"studio.admin",
	"jublawoma.manage",
	"unclet.manage",
	"zelglihof.manage",
	"oliumbi.manage",
]);
