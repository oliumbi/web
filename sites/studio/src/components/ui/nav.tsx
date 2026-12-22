import { Button } from "@base-ui/react/button";
import type { LucideIcon } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { Kicker } from "./text";

/*
 * Sidebar navigation. Rows are 44px and carry a 2px leading marker that is
 * always present, transparent when idle, so switching state never shifts the
 * label. Groups order the work; the active row uses neutral inversion emphasis,
 * leaving Signal for the primary action on the page.
 */

export function Nav({
	label,
	children,
}: {
	label: string;
	children: ReactNode;
}) {
	return (
		<nav aria-label={label} className="grid gap-1 p-2">
			{children}
		</nav>
	);
}

export function NavSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<div>
			<div className="px-3 pb-2 pt-4">
				<Kicker>{title}</Kicker>
			</div>
			<div className="grid gap-1">{children}</div>
		</div>
	);
}

export function NavItem({
	icon: Icon,
	active = false,
	children,
	...props
}: ComponentProps<typeof Button> & {
	icon?: LucideIcon;
	active?: boolean;
	children: ReactNode;
}) {
	const ref = useRef<HTMLButtonElement>(null);
	// Keep the active row visible inside the scrolling rail when a deep link
	// or administration screen sits below the fold on shorter windows.
	useEffect(() => {
		if (active) ref.current?.scrollIntoView({ block: "nearest" });
	}, [active]);
	return (
		<Button
			ref={ref}
			aria-current={active ? "page" : undefined}
			className={[
				"flex min-h-11 w-full scroll-my-2 items-center gap-3 rounded-sm border-l-2 py-0 pl-2.5 pr-3 text-left text-sm font-medium transition-colors",
				active
					? "border-fg bg-surface font-semibold text-fg"
					: "border-transparent text-fg-muted enabled:hover:bg-bg-subtle enabled:hover:text-fg",
			].join(" ")}
			{...props}
		>
			{Icon ? <Icon size={16} aria-hidden="true" /> : null}
			<span className="truncate">{children}</span>
		</Button>
	);
}
