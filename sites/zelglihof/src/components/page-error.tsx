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
		<section className="shell grid min-h-[72vh] place-items-center py-24 text-center">
			<div className="max-w-3xl">
				<h1 className="font-serif font-bold leading-[0.96] tracking-[-0.045em] text-4xl md:text-6xl">
					{degraded
						? m.platform_unavailable_title()
						: rateLimited
							? m.rate_limited_title()
							: m.page_error_title()}
				</h1>
				<p className="mx-auto mt-6 max-w-lg text-lg text-ink/65">
					{degraded
						? m.platform_unavailable_description()
						: rateLimited
							? m.rate_limited_description()
							: m.page_error_description()}
				</p>
				<Button
					className="cta mt-8"
					disabled={pending}
					onClick={() => void router.invalidate()}
				>
					{pending ? m.loading() : m.retry()}
				</Button>
			</div>
		</section>
	);
}
