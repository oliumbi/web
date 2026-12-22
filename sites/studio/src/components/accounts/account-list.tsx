import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Plus } from "lucide-react";
import { listAccounts } from "../../server/accounts.functions";
import { Alert } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { Avatar, ListRow, ListShell } from "../ui/list";
import { LoadingState } from "../ui/loading";
import { PageHeader, PageStack } from "../ui/page-header";
import { Body, Title } from "../ui/text";

export function AccountList({
	onCreate,
	onOpen,
}: {
	onCreate: () => void;
	onOpen: (id: string) => void;
}) {
	const list = useServerFn(listAccounts);
	const query = useQuery({ queryKey: ["accounts"], queryFn: () => list() });
	return (
		<PageStack>
			<PageHeader
				kicker={m.studio_system()}
				title={m.studio_accounts()}
				description={m.studio_accounts_description()}
				actions={
					<Button variant="primary" onClick={onCreate}>
						<Plus size={16} aria-hidden="true" /> {m.create()}
					</Button>
				}
			/>
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : query.isPending ? (
				<LoadingState rows={4} />
			) : query.data.length === 0 ? (
				<EmptyState
					title={m.studio_accounts_empty()}
					description={m.studio_empty_create_hint()}
				/>
			) : (
				<ListShell>
					{query.data.map((account) => (
						<ListRow
							key={account.id}
							leading={
								<Avatar>{account.name.slice(0, 1).toUpperCase()}</Avatar>
							}
							trailing={
								<>
									<Badge>
										{account.enabled
											? m.studio_account_enabled()
											: m.studio_account_disabled()}
									</Badge>
									<ArrowRight size={16} aria-hidden="true" />
								</>
							}
							onClick={() => onOpen(account.id)}
						>
							<Title as="h2" size="sm">
								{account.name}
							</Title>
							<Body>{account.email}</Body>
						</ListRow>
					))}
				</ListShell>
			)}
		</PageStack>
	);
}
