import { Button } from "@base-ui/react/button";
import { isAppError, isPlatformUnavailable } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useRouter, useRouterState } from "@tanstack/react-router";

export function PageError({ error }: { error?: unknown }) {
	const router = useRouter();
	const pending = useRouterState({ select: (state) => state.isLoading });
	const degraded = isPlatformUnavailable(error);
	const rateLimited = isAppError(error) && error.code === "rate-limited";

	return (
		<section className="shell status-page">
			<div>
				<h1>
					{degraded
						? m.platform_unavailable_title()
						: rateLimited
							? m.rate_limited_title()
							: m.page_error_title()}
				</h1>
				<p className="mb-8 max-w-[560px] text-[1.05rem] leading-[1.7] text-ink-soft">
					{degraded
						? m.platform_unavailable_description()
						: rateLimited
							? m.rate_limited_description()
							: m.page_error_description()}
				</p>
				<Button
					className="button dark"
					disabled={pending}
					onClick={() => void router.invalidate()}
				>
					{pending ? m.loading() : m.retry()}
				</Button>
			</div>
			<img src="/images/doodles/strolling.svg" alt="" />
		</section>
	);
}
