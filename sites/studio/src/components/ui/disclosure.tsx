import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/*
 * Quiet inline disclosure on Base UI Collapsible. Used for secondary help
 * (for example the Markdown syntax reference) so the form keeps its calm
 * rhythm; the chevron rotates only, nothing scales or bounces.
 */
export function Disclosure({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<Collapsible.Root className="group grid gap-1">
			<Collapsible.Trigger className="inline-flex min-h-11 w-fit items-center gap-2 rounded-sm text-left text-xs text-fg-muted transition-colors hover:text-fg">
				<ChevronDown
					size={14}
					className="shrink-0 transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] group-data-panel-open:rotate-180"
					aria-hidden="true"
				/>
				<span>{title}</span>
			</Collapsible.Trigger>
			<Collapsible.Panel className="text-xs text-fg-muted">
				<div className="pb-1">{children}</div>
			</Collapsible.Panel>
		</Collapsible.Root>
	);
}
