import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { deleteAccount, getAccount } from "../../server/accounts.functions";
import { AccountEditor } from "../account-editor";
import { DeleteConfirmation } from "../delete-confirmation";
import { Alert } from "../ui/alert";
import { Button } from "../ui/button";
import { LoadingState } from "../ui/loading";
import { PageStack } from "../ui/page-header";
import { RecordHeader } from "../ui/record-header";

export function AccountWorkspace({
	id,
	onClose,
}: {
	id: string;
	onClose: () => void;
}) {
	const cache = useQueryClient();
	const get = useServerFn(getAccount);
	const remove = useServerFn(deleteAccount);
	const [deleting, setDeleting] = useState(false);
	const query = useQuery({
		queryKey: ["account", id],
		queryFn: () => get({ data: id }),
	});
	const deletion = useMutation({
		mutationFn: () => remove({ data: id }),
		onSuccess: async () => {
			cache.removeQueries({ queryKey: ["account", id] });
			await cache.invalidateQueries({ queryKey: ["accounts"] });
		},
	});
	if (query.data) {
		return (
			<>
				<AccountEditor
					account={query.data.account}
					permissions={query.data.permissions.map((entry) => entry.permission)}
					onClose={onClose}
					onDelete={() => {
						deletion.reset();
						setDeleting(true);
					}}
				/>
				{deleting && (
					<DeleteConfirmation
						pending={deletion.isPending}
						error={deletion.isError}
						onConfirm={() => deletion.mutate(undefined, { onSuccess: onClose })}
						onClose={() => setDeleting(false)}
					/>
				)}
			</>
		);
	}
	return (
		<PageStack>
			<RecordHeader
				breadcrumb={false}
				backLabel={m.studio_back_to_target({ target: m.studio_accounts() })}
				onBack={onClose}
				kicker={m.studio_account_workspace()}
				title={m.studio_account_workspace()}
			/>
			{query.isPending ? <LoadingState rows={4} /> : null}
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : null}
		</PageStack>
	);
}
