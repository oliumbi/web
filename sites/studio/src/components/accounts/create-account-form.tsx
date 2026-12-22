import { Form } from "@base-ui/react/form";
import { m } from "@oliumbi/i18n/messages";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { UserRound } from "lucide-react";
import { newAccountSchema } from "../../model/accounts";
import { createAccount } from "../../server/accounts.functions";
import { Button } from "../ui/button";
import { FormFooter } from "../ui/form-footer";
import { InlineFeedback } from "../ui/inline-feedback";
import { PageStack } from "../ui/page-header";
import { Panel } from "../ui/panel";
import { RecordHeader } from "../ui/record-header";
import { TextField, validatePassword } from "../ui/text-field";

export function CreateAccountForm({
	onClose,
	onCreated,
}: {
	onClose: () => void;
	onCreated: () => void;
}) {
	const cache = useQueryClient();
	const create = useServerFn(createAccount);
	const creation = useMutation({
		mutationFn: (form: FormData) =>
			create({ data: newAccountSchema.parse(Object.fromEntries(form)) }),
		onSuccess: () => cache.invalidateQueries({ queryKey: ["accounts"] }),
	});
	return (
		<PageStack>
			<RecordHeader
				backLabel={m.studio_back_to_target({ target: m.studio_accounts() })}
				onBack={onClose}
				kicker={m.studio_account_workspace()}
				title={m.studio_create_account()}
				description={m.studio_create_account_help()}
			/>
			<div className="max-w-2xl">
				<Panel title={m.studio_profile_details()} icon={UserRound}>
					<Form
						className="grid gap-5"
						onChange={() => {
							if (creation.isSuccess || creation.isError) creation.reset();
						}}
						onSubmit={(event) => {
							event.preventDefault();
							if (creation.isPending) return;
							creation.mutate(new FormData(event.currentTarget), {
								onSuccess: onCreated,
							});
						}}
					>
						<TextField
							disabled={creation.isPending}
							name="name"
							label={m.username()}
							minLength={2}
							required
						/>
						<TextField
							disabled={creation.isPending}
							name="email"
							type="email"
							label={m.email()}
							required
						/>
						<TextField
							disabled={creation.isPending}
							name="password"
							type="password"
							autoComplete="new-password"
							label={m.studio_new_password()}
							validate={validatePassword}
							required
						/>
						<FormFooter>
							<Button
								type="button"
								variant="secondary"
								onClick={() => onClose()}
							>
								{m.cancel()}
							</Button>
							<Button
								type="submit"
								variant="primary"
								disabled={creation.isPending}
							>
								{creation.isPending ? m.studio_creating() : m.create()}
							</Button>
						</FormFooter>
						<InlineFeedback tone="danger" reserve="block">
							{creation.isError ? m.error_generic() : null}
						</InlineFeedback>
					</Form>
				</Panel>
			</div>
		</PageStack>
	);
}
