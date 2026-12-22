import { m } from "@oliumbi/i18n/messages";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { formatTimestamp } from "../../model/dates";
import { getMessage } from "../../server/messages.functions";
import { Alert } from "../ui/alert";
import { AttemptRow } from "../ui/attempt-row";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { ListShell } from "../ui/list";
import { LoadingState } from "../ui/loading";
import { PageStack } from "../ui/page-header";
import { Panel } from "../ui/panel";
import { RecordHeader } from "../ui/record-header";
import { MessageStatus } from "./message-status";

export function MessageDetail({
	id,
	onClose,
}: {
	id: string;
	onClose: () => void;
}) {
	const get = useServerFn(getMessage);
	const query = useQuery({
		queryKey: ["message", id],
		queryFn: () => get({ data: id }),
	});
	return (
		<PageStack>
			<RecordHeader
				backLabel={m.studio_back_to_target({ target: m.studio_messages() })}
				onBack={onClose}
				kicker={m.studio_messages()}
				title={query.data?.message.subject ?? m.message()}
				aside={
					query.data ? (
						<MessageStatus status={query.data.message.status} />
					) : null
				}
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
			{query.data ? (
				<Panel
					title={m.studio_attempts()}
					description={m.studio_delivery_attempts()}
				>
					{query.data.attempts.length === 0 ? (
						<EmptyState />
					) : (
						<ListShell as="ol">
							{query.data.attempts.map((attempt) => (
								<AttemptRow
									key={attempt.attemptNumber}
									index={String(attempt.attemptNumber).padStart(2, "0")}
									outcome={attempt.outcome ?? m.studio_status_pending()}
									timestamp={formatTimestamp(attempt.startedAt)}
									error={
										attempt.detail
											? `${attempt.detail.code}: ${attempt.detail.message}`
											: undefined
									}
								/>
							))}
						</ListShell>
					)}
				</Panel>
			) : null}
		</PageStack>
	);
}
