import { Form } from "@base-ui/react/form";
import { m } from "@oliumbi/i18n/messages";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Alert } from "./ui/alert";
import { AtmospherePanel } from "./ui/atmosphere-panel";
import { StudioBrand } from "./ui/brand";
import { Button } from "./ui/button";
import { Split } from "./ui/split";
import { Body, Title } from "./ui/text";
import { TextField } from "./ui/text-field";

export function LoginView() {
	const router = useRouter();
	const mutation = useMutation({
		mutationFn: async (credentials: { username: string; password: string }) => {
			const response = await fetch("/api/session/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(credentials),
			});
			if (!response.ok) {
				const body = (await response.json().catch(() => null)) as {
					error?: string;
				} | null;
				throw new Error(
					response.status === 429 || body?.error === "rate-limited"
						? "rate-limited"
						: "Login failed",
				);
			}
			return response.json();
		},
		onSuccess: () => router.invalidate(),
	});
	return (
		<Split
			scenery={
				<AtmospherePanel layout="scenery">
					<div className="relative flex w-full items-end justify-between gap-6">
						<p className="ink-chip">studio.oliumbi</p>
						<p className="text-4xl font-semibold leading-[0.92] tracking-display md:text-5xl">
							Studio.
						</p>
					</div>
				</AtmospherePanel>
			}
		>
			<div className="flex w-full max-w-md flex-col gap-8 px-6 py-10 md:px-12">
				<StudioBrand />
				<div className="grid gap-2">
					<Title as="h1" size="lg">
						{m.studio_login_title()}
					</Title>
					<Body>{m.studio_login_description()}</Body>
				</div>
				<Form
					className="flex w-full flex-col gap-6"
					onSubmit={(event) => {
						event.preventDefault();
						if (mutation.isPending) return;
						const form = new FormData(event.currentTarget);
						mutation.mutate({
							username: String(form.get("username")),
							password: String(form.get("password")),
						});
					}}
				>
					<div className="flex flex-col gap-5">
						<TextField
							name="username"
							label={m.username()}
							autoComplete="username"
							required
							autoFocus
						/>
						<TextField
							name="password"
							label={m.password()}
							type="password"
							autoComplete="current-password"
							required
						/>
					</div>
					<div className="flex flex-col gap-4">
						<Button
							variant="primary"
							type="submit"
							disabled={mutation.isPending}
							className="w-full"
						>
							{mutation.isPending ? m.studio_login_pending() : m.studio_login()}
						</Button>
						{/* Measured for the longest failure message at 320px: the form
						    never moves when sign-in fails or the error clears. */}
						<div className="min-h-[7rem]">
							<Alert tone="error">
								{mutation.isError
									? mutation.error instanceof Error &&
										mutation.error.message === "rate-limited"
										? m.studio_login_rate_limited()
										: m.studio_login_error()
									: null}
							</Alert>
						</div>
					</div>
				</Form>
			</div>
		</Split>
	);
}
