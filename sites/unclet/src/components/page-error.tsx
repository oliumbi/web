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
		<section className="shell grid min-h-[78vh] place-items-center py-32 text-center">
			<div className="max-w-3xl">
				<h1 className="font-serif font-medium leading-[0.95] tracking-[-0.045em] text-5xl md:text-7xl">
					{degraded
						? m.platform_unavailable_title()
						: rateLimited
							? m.rate_limited_title()
							: m.page_error_title()}
				</h1>
				<p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-bone/65">
					{degraded
						? m.platform_unavailable_description()
						: rateLimited
							? m.rate_limited_description()
							: m.page_error_description()}
				</p>
				<Button
					className="cta mt-10"
					disabled={pending}
					onClick={() => void router.invalidate()}
				>
					{pending ? m.loading() : m.retry()}
				</Button>
			</div>
		</section>
	);
}
