import { m } from "@oliumbi/i18n/messages";
import type { Account } from "@oliumbi/identity";
import { AccountDetailsForm } from "./accounts/account-details-form";
import { AccountPasswordForm } from "./accounts/account-password-form";
import { AccountPermissions } from "./accounts/account-permissions";
import { NotificationPreferences } from "./notifications/notification-preferences";
import { Button } from "./ui/button";
import { DangerZone } from "./ui/danger-zone";
import { PageStack } from "./ui/page-header";
import { RecordHeader } from "./ui/record-header";

export function AccountEditor({
	account,
	permissions,
	onClose,
	onDelete,
}: {
	account: Account;
	permissions: string[];
	onClose: () => void;
	onDelete: () => void;
}) {
	return (
		<PageStack>
			<RecordHeader
				backLabel={m.studio_back_to_target({ target: m.studio_accounts() })}
				onBack={onClose}
				kicker={m.studio_account_workspace()}
				title={account.name}
				description={m.studio_account_settings()}
			/>
			<div className="grid gap-x-6 gap-y-6 max-md:grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr]">
				<AccountDetailsForm account={account} subgrid />
				<AccountPermissions
					accountId={account.id}
					permissions={permissions}
					subgrid
				/>
			</div>
			<NotificationPreferences accountId={account.id} />
			<AccountPasswordForm accountId={account.id} />
			<DangerZone
				title={m.delete_record()}
				description={m.confirm_delete_description()}
				actions={
					<Button variant="danger" onClick={onDelete}>
						{m.delete_record()}
					</Button>
				}
			/>
		</PageStack>
	);
}
