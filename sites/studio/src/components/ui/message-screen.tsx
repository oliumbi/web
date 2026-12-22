import type { ReactNode } from "react";
import { metaClass } from "./text";

/*
 * The standalone panel used when a screen has no content to show: not found, a
 * failed load. Keeps the identity mark at the top so even an error screen looks
 * like part of studio.oliumbi. Standalone panel: surface-raised, strong line,
 * 8px radius, no shadow.
 */
export function MessageScreen({
	brand,
	code,
	children,
}: {
	brand: ReactNode;
	code?: ReactNode;
	children: ReactNode;
}) {
	return (
		<main className="flex min-h-dvh items-center justify-center p-6">
			<div className="w-full max-w-md overflow-hidden rounded-md border border-line-strong bg-surface-raised">
				<div className="flex items-center gap-2.5 border-b border-line px-6 py-5">
					{brand}
				</div>
				{code ? (
					<div
						className={`flex items-center gap-2.5 border-b border-line px-6 py-4 text-fg-muted ${metaClass}`}
					>
						{code}
					</div>
				) : null}
				<div className="grid gap-4 p-6">{children}</div>
			</div>
		</main>
	);
}
