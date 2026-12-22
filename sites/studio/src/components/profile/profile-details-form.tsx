import { Form } from "@base-ui/react/form";
import { m } from "@oliumbi/i18n/messages";
import type { Account } from "@oliumbi/identity";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { UserRound } from "lucide-react";
import { profileSchema } from "../../model/profile";
import { updateProfile } from "../../server/profile.functions";
import { Button } from "../ui/button";
import { FormFooter } from "../ui/form-footer";
import { InlineFeedback } from "../ui/inline-feedback";
import { Panel } from "../ui/panel";
import { TextField } from "../ui/text-field";

export function ProfileDetailsForm({
	account,
	subgrid = false,
}: {
	account: Account;
	subgrid?: boolean;
}) {
	const cache = useQueryClient();
	const router = useRouter();
	const update = useServerFn(updateProfile);
	const saving = useMutation({
		mutationFn: async (form: FormData) =>
			update({ data: profileSchema.parse(Object.fromEntries(form)) }),
		onSuccess: async () => {
			await cache.invalidateQueries({ queryKey: ["profile"] });
			await router.invalidate();
		},
	});
	return (
		<Panel
			subgrid={subgrid}
			title={m.studio_profile_details()}
			description={m.studio_profile_details_help()}
			icon={UserRound}
		>
			<Form
				className="grid gap-5"
				onChange={() => {
					if (saving.isSuccess || saving.isError) saving.reset();
				}}
				onSubmit={(event) => {
					event.preventDefault();
					if (saving.isPending) return;
					saving.mutate(new FormData(event.currentTarget));
				}}
			>
				<TextField
					disabled={saving.isPending}
					name="name"
					label={m.username()}
					defaultValue={account.name}
					minLength={2}
					required
				/>
				<TextField
					disabled={saving.isPending}
					name="email"
					type="email"
					label={m.email()}
					defaultValue={account.email}
					required
				/>
				<FormFooter>
					<Button variant="primary" type="submit" disabled={saving.isPending}>
						{m.save()}
					</Button>
				</FormFooter>
				<InlineFeedback
					tone={saving.isError ? "danger" : "success"}
					reserve="block"
				>
					{saving.isError
						? m.error_generic()
						: saving.isSuccess
							? m.studio_profile_saved()
							: null}
				</InlineFeedback>
			</Form>
		</Panel>
	);
}
