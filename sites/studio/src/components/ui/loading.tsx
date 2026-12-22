import { m } from "@oliumbi/i18n/messages";

/*
 * Structure-preserving loading state: a fixed number of hairline rows in the
 * shape of a list, with the mono loading label announced to assistive tech.
 * Replacing the skeleton with content keeps the page height nearly constant.
 */
export function LoadingState({
	rows = 4,
	label = m.loading(),
}: {
	rows?: number;
	label?: string;
}) {
	return (
		<div role="status" aria-live="polite" className="grid">
			<span className="sr-only">{label}</span>
			<div aria-hidden="true" className="grid border-t border-line">
				{Array.from({ length: rows }, (_, index) => (
					<div
						key={index}
						className="grid min-h-16 grid-cols-[minmax(0,1fr)_5rem] items-center gap-4 border-b border-line py-4"
					>
						<div className="grid gap-2">
							<span
								className={`h-3 rounded-sm bg-surface ${index % 2 === 0 ? "w-1/3" : "w-1/4"}`}
							/>
							<span className="h-2.5 w-1/2 rounded-sm bg-surface" />
						</div>
						<span className="h-3 w-16 justify-self-end rounded-sm bg-surface" />
					</div>
				))}
			</div>
		</div>
	);
}
