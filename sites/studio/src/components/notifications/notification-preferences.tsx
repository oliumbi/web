import type { NotificationEvent } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { notificationEventDefinitions } from "../../model/notification-events";
import { siteName } from "../../model/site-name";
import {
	getNotificationPreferences,
	setNotificationPreference,
} from "../../server/notifications.functions";
import { Alert } from "../ui/alert";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { InlineFeedback } from "../ui/inline-feedback";
import { ListShell } from "../ui/list";
import { LoadingState } from "../ui/loading";
import { Panel } from "../ui/panel";
import { SwitchField } from "../ui/switch";
import { Title } from "../ui/text";

type PreferenceSetting = {
	event: NotificationEvent;
	inApp: boolean;
	email: boolean;
};

/*
 * Account-bound notification settings: one row per event available to the
 * account through its roles, with independent Studio-inbox and email switches
 * on two fixed columns so every row lines up. Toggling writes optimistically
 * and rolls back on failure; the reserved feedback block at the bottom never
 * shifts the rows when feedback appears.
 */
export function NotificationPreferences({
	accountId,
	className,
}: {
	accountId: string;
	className?: string;
}) {
	const cache = useQueryClient();
	const get = useServerFn(getNotificationPreferences);
	const save = useServerFn(setNotificationPreference);
	const key = ["notification-preferences", accountId];
	const query = useQuery({
		queryKey: key,
		queryFn: () => get({ data: { accountId } }),
	});
	const mutation = useMutation({
		mutationFn: (input: {
			accountId: string;
			event: NotificationEvent;
			inApp: boolean;
			email: boolean;
		}) => save({ data: input }),
		onMutate: async (input) => {
			await cache.cancelQueries({ queryKey: key });
			const previous = cache.getQueryData<{
				settings: PreferenceSetting[];
			}>(key);
			if (previous) {
				cache.setQueryData(key, {
					settings: previous.settings.map((setting) =>
						setting.event === input.event
							? {
									event: setting.event,
									inApp: input.inApp,
									email: input.email,
								}
							: setting,
					),
				});
			}
			return { previous };
		},
		onError: (_error, _input, context) => {
			if (context?.previous) cache.setQueryData(key, context.previous);
		},
		onSuccess: async () => {
			await cache.invalidateQueries({ queryKey: key });
		},
	});
	const settings = query.data?.settings ?? [];
	const byEvent = new Map(settings.map((setting) => [setting.event, setting]));
	const available = notificationEventDefinitions.filter((definition) =>
		byEvent.has(definition.event),
	);
	const sites = [...new Set(available.map((definition) => definition.site))];

	return (
		<Panel
			className={className}
			title={m.studio_notifications_preferences()}
			description={m.studio_notifications_preferences_help()}
			icon={Bell}
		>
			<div className="grid gap-5">
				{query.isPending ? <LoadingState rows={3} /> : null}
				{query.isError ? (
					<Alert>
						<span>{m.error_generic()}</span>
						<Button size="sm" onClick={() => void query.refetch()}>
							{m.retry()}
						</Button>
					</Alert>
				) : null}
				{!query.isPending && !query.isError && available.length === 0 ? (
					<EmptyState
						title={m.studio_notifications_preferences()}
						description={m.studio_notifications_preferences_empty()}
					/>
				) : null}
				{!query.isPending && !query.isError && available.length > 0 ? (
					<div className="grid gap-6">
						{sites.map((site) => {
							const definitions = available.filter(
								(definition) => definition.site === site,
							);
							return (
								<section key={site} className="grid gap-3">
									<Title as="h3" size="sm">
										{siteName(site)}
									</Title>
									<ListShell>
										{definitions.map((definition) => {
											const setting = byEvent.get(definition.event);
											if (!setting) return null;
											return (
												<div
													key={definition.event}
													className="grid gap-3 bg-bg py-4 lg:grid-cols-[minmax(0,1fr)_8rem_8rem] lg:items-center lg:gap-x-6 lg:gap-y-0"
												>
													<div className="grid gap-1">
														<span className="text-sm font-medium leading-5 text-fg">
															{definition.label()}
														</span>
														<span className="text-xs leading-5 text-fg-muted">
															{definition.description}
														</span>
													</div>
													<div className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:contents">
														<SwitchField
															compact
															className="lg:justify-self-center"
															name={`${definition.event}:in-app`}
															label={m.studio_notifications_inbox()}
															ariaLabel={`${definition.label()}: ${m.studio_notifications_inbox()}`}
															checked={setting.inApp}
															disabled={mutation.isPending}
															onChange={(inApp) =>
																mutation.mutate({
																	accountId,
																	event: definition.event,
																	inApp,
																	email: setting.email,
																})
															}
														/>
														<SwitchField
															compact
															className="lg:justify-self-center"
															name={`${definition.event}:email`}
															label={m.studio_notifications_email()}
															ariaLabel={`${definition.label()}: ${m.studio_notifications_email()}`}
															checked={setting.email}
															disabled={mutation.isPending}
															onChange={(email) =>
																mutation.mutate({
																	accountId,
																	event: definition.event,
																	inApp: setting.inApp,
																	email,
																})
															}
														/>
													</div>
												</div>
											);
										})}
									</ListShell>
								</section>
							);
						})}
					</div>
				) : null}
				<InlineFeedback
					tone={mutation.isError ? "danger" : "success"}
					reserve="block"
				>
					{mutation.isError
						? m.studio_notifications_error()
						: mutation.isSuccess
							? m.studio_notifications_saved()
							: null}
				</InlineFeedback>
			</div>
		</Panel>
	);
}
