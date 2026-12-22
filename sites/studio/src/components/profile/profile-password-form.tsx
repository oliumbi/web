import { Form } from "@base-ui/react/form";
import { m } from "@oliumbi/i18n/messages";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { profilePasswordSchema } from "../../model/profile";
import { changeProfilePassword } from "../../server/profile.functions";
import { Button } from "../ui/button";
import { validatePassword } from "../ui/field";
import { FormFooter } from "../ui/form-footer";
import { InlineFeedback } from "../ui/inline-feedback";
import { Panel } from "../ui/panel";
import { TextField } from "../ui/text-field";

export function ProfilePasswordForm({
	subgrid = false,
}: {
	subgrid?: boolean;
}) {
	const router = useRouter();
	const formRef = useRef<HTMLFormElement>(null);
	const changePassword = useServerFn(changeProfilePassword);
	const password = useMutation({
		mutationFn: changePassword,
		onSuccess: () => router.invalidate(),
	});
	const [validation, setValidation] = useState("");
	function submitPassword(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (password.isPending) return;
		const result = profilePasswordSchema.safeParse(
			Object.fromEntries(new FormData(event.currentTarget)),
		);
		if (!result.success) {
			setValidation(m.studio_password_mismatch());
			return;
		}
		setValidation("");
		password.mutate(
			{ data: result.data },
			{ onSuccess: () => formRef.current?.reset() },
		);
	}
	return (
		<Panel
			subgrid={subgrid}
			title={m.password()}
			description={m.studio_password_help()}
			icon={KeyRound}
		>
			<Form
				ref={formRef}
				className="grid gap-5"
				onSubmit={submitPassword}
				onChange={() => {
					setValidation("");
					if (password.isSuccess || password.isError) password.reset();
				}}
			>
				<TextField
					disabled={password.isPending}
					name="password"
					type="password"
					autoComplete="new-password"
					label={m.studio_new_password()}
					validate={validatePassword}
					required
				/>
				<TextField
					disabled={password.isPending}
					name="confirmation"
					type="password"
					autoComplete="new-password"
					label={m.studio_password_confirmation()}
					validate={(value, formValues) =>
						value !== formValues.password
							? m.validation_password_mismatch()
							: null
					}
					required
				/>
				<FormFooter>
					<Button
						variant="secondary"
						type="submit"
						disabled={password.isPending}
					>
						{m.studio_change_password()}
					</Button>
				</FormFooter>
				<InlineFeedback
					tone={validation || password.isError ? "danger" : "success"}
					reserve="block"
				>
					{validation ||
						(password.isError
							? m.error_generic()
							: password.isSuccess
								? m.studio_password_saved()
								: null)}
				</InlineFeedback>
			</Form>
		</Panel>
	);
}
