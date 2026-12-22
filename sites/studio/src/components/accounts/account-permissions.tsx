import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { studioRoles } from "../../model/permissions";
import { setPermission } from "../../server/accounts.functions";
import { InlineFeedback } from "../ui/inline-feedback";
import { ListShell } from "../ui/list";
import { Panel } from "../ui/panel";
import { SwitchField } from "../ui/switch";
import { Body } from "../ui/text";

/*
 * Roles are a catalog, not a bag of strings: Administrator covers Studio and
 * every site, each site editorship covers that one site's work (content,
 * media, submissions, newsletter, traffic). Notification availability follows
 * the same roles, so removing a site role also removes its notification rows
 * from the preferences panel below.
 */
export function AccountPermissions({
	accountId,
	permissions,
	subgrid = false,
}: {
	accountId: string;
	permissions: string[];
	subgrid?: boolean;
}) {
	const cache = useQueryClient();
	const router = useRouter();
	const grant = useServerFn(setPermission);
	const [local, setLocal] = useState(permissions);
	const [failed, setFailed] = useState(false);
	useEffect(() => setLocal(permissions), [permissions]);
	const change = useMutation({
		mutationFn: (input: { permission: string; granted: boolean }) =>
			grant({
				data: {
					id: accountId,
					permission: input.permission as Parameters<
						typeof grant
					>[0]["data"]["permission"],
					granted: input.granted,
				},
			}),
		onMutate: () => setFailed(false),
		onSuccess: async (_data, input) => {
			setLocal((current) =>
				input.granted
					? [...new Set([...current, input.permission])]
					: current.filter((permission) => permission !== input.permission),
			);
			await Promise.all([
				cache.invalidateQueries({ queryKey: ["account", accountId] }),
				cache.invalidateQueries({ queryKey: ["accounts"] }),
				cache.invalidateQueries({
					queryKey: ["notification-preferences", accountId],
				}),
			]);
			await router.invalidate();
		},
		onError: (_error, input) => {
			setLocal((current) =>
				input.granted
					? current.filter((permission) => permission !== input.permission)
					: [...new Set([...current, input.permission])],
			);
			setFailed(true);
		},
	});

	return (
		<Panel
			subgrid={subgrid}
			title={m.studio_permissions()}
			description={m.studio_permissions_help()}
			icon={ShieldCheck}
		>
			<div className="grid gap-5">
				<ListShell>
					{studioRoles.map((role) => (
						<div key={role.id} className="bg-bg py-2">
							<SwitchField
								name={role.id}
								label={role.label()}
								description={role.description}
								checked={local.includes(role.id)}
								disabled={change.isPending}
								onChange={(granted) => {
									setLocal((current) =>
										granted
											? [...new Set([...current, role.id])]
											: current.filter((item) => item !== role.id),
									);
									change.mutate({ permission: role.id, granted });
								}}
							/>
						</div>
					))}
				</ListShell>
				{local.length === 0 ? <Body>{m.studio_roles_empty()}</Body> : null}
				<InlineFeedback tone="danger" reserve="block">
					{failed ? m.studio_permissions_save_error() : null}
				</InlineFeedback>
			</div>
		</Panel>
	);
}
