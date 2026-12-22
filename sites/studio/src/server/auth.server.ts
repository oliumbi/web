import { AppError, type SiteId, toAppError } from "@oliumbi/contracts";
import { platform } from "@oliumbi/platform-client/server";
import {
	getRequestHeader,
	setResponseHeader,
} from "@tanstack/react-start/server";
import { identity } from "./identity.server";
import { mayManage } from "./roles";
import {
	isInvalidSession,
	readSessionToken,
	secureCookiesEnabled,
	sessionCookieHeader,
} from "./session";

const secure = secureCookiesEnabled();

function requestToken() {
	return readSessionToken(getRequestHeader("cookie") ?? null, secure);
}

function sessionCookie(value: string, expires: Date) {
	setResponseHeader("Set-Cookie", sessionCookieHeader(secure, value, expires));
}

export function clearSessionCookie() {
	sessionCookie("", new Date(0));
}

export async function login(name: string, password: string) {
	const session = await identity.createSession(name, password);
	if (!session.token || !session.expiresAt || !session.actor) {
		throw new AppError("internal", "Platform returned an invalid session");
	}
	sessionCookie(session.token, new Date(session.expiresAt));
	return {
		id: session.actor.id ?? "",
		name: session.actor.name ?? "",
		displayName: session.actor.name ?? "",
		username: session.actor.name ?? "",
		permissions: session.actor.permissions ?? [],
	};
}

export async function currentActor() {
	const token = requestToken();
	if (!token) return null;
	try {
		const actor = await platform(token).GET("/api/v1/auth/session");
		const data = actor.data;
		if (!data) {
			clearSessionCookie();
			return null;
		}
		return {
			id: data.id ?? "",
			name: data.name ?? "",
			displayName: data.name ?? "",
			username: data.name ?? "",
			permissions: data.permissions ?? [],
		};
	} catch (error) {
		if (isInvalidSession(error)) {
			clearSessionCookie();
			return null;
		}
		// One boundary: a failure leaves typed, never as a raw driver/HTTP error.
		throw toAppError(error);
	}
}

export async function requireActor(site?: SiteId) {
	const actor = await requireAuthenticatedActor();
	if (!mayManage(actor.permissions, site))
		throw new AppError("forbidden", "Not authorized");
	return actor;
}

export async function requireAuthenticatedActor() {
	const actor = await currentActor();
	if (!actor) throw new AppError("unauthorized", "Not authenticated");
	return actor;
}

export async function logout() {
	const token = requestToken();
	try {
		if (token) await identity.revokeSession(token);
	} catch (error) {
		if (!isInvalidSession(error)) throw toAppError(error);
	} finally {
		clearSessionCookie();
	}
}
