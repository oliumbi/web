import type { ReactNode } from "react";

/*
 * The navigation rail. Full height on the base canvas, separated from the
 * content by a hairline rather than a shadow or a second surface. Header stays
 * fixed; the middle column scrolls with the global scrollbar. Account controls
 * live in the top bar, not in the rail.
 */

export function Sidebar({ children }: { children: ReactNode }) {
	return (
		<aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-hidden border-r border-line bg-bg md:flex">
			{children}
		</aside>
	);
}

export function SidebarHeader({
	action,
	children,
}: {
	action?: ReactNode;
	children?: ReactNode;
}) {
	return (
		<div className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-4">
			<div className="flex min-w-0 flex-1 items-center">{children}</div>
			{action}
		</div>
	);
}
