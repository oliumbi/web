import { isAppError, isPlatformUnavailable } from "@oliumbi/contracts";
import { useRouter } from "@tanstack/react-router";

export function PageError({ error }: { error?: unknown }) {
	const router = useRouter();
	const degraded = isPlatformUnavailable(error);
	const rateLimited = isAppError(error) && error.code === "rate-limited";
	return (
		<div className="frame">
			<section className="status">
				<p className="label">
					{degraded
						? "DEGRADED / 503"
						: rateLimited
							? "RATE LIMIT / 429"
							: "ERR / 500"}
				</p>
				<h1 className="status-title">
					{degraded
						? "Dynamic content is temporarily unavailable."
						: rateLimited
							? "Too many requests."
							: "Page could not be loaded."}
				</h1>
				<p className="status-copy">
					{degraded
						? "The site itself is online, but the shared platform cannot be reached right now. Static pages remain available; please try again shortly."
						: rateLimited
							? "You are sending requests faster than the site can answer. Wait a moment and try again."
							: "The request was interrupted. Try again - if it keeps failing, come back in a moment."}
				</p>
				<div className="status-actions">
					<button
						className="btn btn-signal"
						type="button"
						onClick={() => void router.invalidate()}
					>
						Try again
					</button>
					<a className="btn btn-default" href="/">
						Back to home
					</a>
				</div>
			</section>
		</div>
	);
}
