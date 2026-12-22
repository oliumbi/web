import { m } from "@oliumbi/i18n/messages";
import { LogOut } from "lucide-react";
import { IconButton } from "./ui/button";

/*
 * Top-right account controls. Both actions are direct: the account button
 * opens the profile, the icon button signs out. No dropdown sits between the
 * trigger and its action, so nothing can be wider than the element that
 * opened it.
 */
export function AccountButton({
	displayName,
	onClick,
}: {
	displayName: string;
	onClick: () => void;
}) {
	const initial = displayName.trim().slice(0, 1).toUpperCase() || "?";
	return (
		<button
			type="button"
			onClick={onClick}
			aria-label={`${m.studio_account_area()}: ${displayName}`}
			className="inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-left text-sm text-fg transition-colors hover:bg-bg-subtle"
		>
			<span
				className="grid size-7 shrink-0 place-items-center rounded-sm bg-fg font-mono text-2xs font-semibold text-bg"
				aria-hidden="true"
			>
				{initial}
			</span>
			<span
				className="hidden max-w-[10rem] truncate sm:inline"
				aria-hidden="true"
			>
				{displayName}
			</span>
		</button>
	);
}

export function SignOutButton({
	onLogout,
	pending,
}: {
	onLogout: () => void;
	pending: boolean;
}) {
	return (
		<IconButton
			label={pending ? m.studio_sign_out_pending() : m.studio_sign_out()}
			disabled={pending}
			onClick={onLogout}
		>
			<LogOut size={18} aria-hidden="true" />
		</IconButton>
	);
}
