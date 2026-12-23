import { isAppError, isPlatformUnavailable } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { StudioBrand } from "./ui/brand";
import { Button } from "./ui/button";
import { MessageScreen } from "./ui/message-screen";
import { Body, Title } from "./ui/text";

export function PageError({ error }: { error?: unknown }) {
	const router = useRouter();
	const pending = useRouterState({ select: (state) => state.isLoading });
	const degraded = isPlatformUnavailable(error);
	const rateLimited = isAppError(error) && error.code === "rate-limited";

	return (
		<MessageScreen brand={<StudioBrand />}>
			<Title as="h1">
				{degraded
					? m.platform_unavailable_title()
					: rateLimited
						? m.rate_limited_title()
						: m.page_error_title()}
			</Title>
			<Body>
				{degraded
					? m.platform_unavailable_description()
					: rateLimited
						? m.rate_limited_description()
						: m.page_error_description()}
			</Body>
			<div className="flex flex-wrap gap-3">
				<Button
					variant="primary"
					disabled={pending}
					onClick={() => void router.invalidate()}
				>
					{pending ? m.loading() : m.retry()}
				</Button>
				<Button variant="secondary" render={<a href="/" />}>
					{m.studio_back_to_studio()}
				</Button>
			</div>
		</MessageScreen>
	);
}
