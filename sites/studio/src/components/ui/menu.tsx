import { Menu } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import {
	overlayOffset,
	overlayPopupClass,
	overlayPositionerClass,
} from "./overlay";

/*
 * The only dropdown: the full-width sidebar trigger (site switcher) so the rail
 * keeps its height whether or not the menu is open. The popup matches the
 * trigger width and left edge. Single-choice menus use the RadioGroup /
 * RadioItem parts so the selected option is announced as such.
 */

export function MenuRoot({ children }: { children: ReactNode }) {
	return <Menu.Root>{children}</Menu.Root>;
}

const triggerVariants = {
	row: "flex min-h-16 w-full items-center gap-2 border border-transparent px-4 py-2 text-left transition-colors hover:bg-surface data-popup-open:bg-surface",
} as const;

export function MenuTrigger({
	className,
	children,
	...props
}: ComponentProps<typeof Menu.Trigger>) {
	return (
		<Menu.Trigger
			className={[triggerVariants.row, className ?? ""].join(" ")}
			{...props}
		>
			{children}
		</Menu.Trigger>
	);
}

export function MenuPanel({ children }: { children: ReactNode }) {
	return (
		<Menu.Portal>
			<Menu.Positioner
				className={overlayPositionerClass}
				sideOffset={overlayOffset}
				align="start"
				collisionPadding={0}
			>
				<Menu.Popup
					className={`${overlayPopupClass} max-h-80 w-[var(--anchor-width)] min-w-0 overflow-y-auto p-1`}
				>
					{children}
				</Menu.Popup>
			</Menu.Positioner>
		</Menu.Portal>
	);
}

export function MenuRadioGroup({
	children,
	...props
}: ComponentProps<typeof Menu.RadioGroup> & { children: ReactNode }) {
	return <Menu.RadioGroup {...props}>{children}</Menu.RadioGroup>;
}

export function MenuRadioItem({
	children,
	...props
}: ComponentProps<typeof Menu.RadioItem> & { children: ReactNode }) {
	return (
		<Menu.RadioItem
			className="grid min-h-11 cursor-pointer grid-cols-[1rem_minmax(0,1fr)] items-center gap-3 rounded-sm px-3 text-left text-sm text-fg data-highlighted:bg-fg data-highlighted:text-bg data-disabled:cursor-not-allowed data-disabled:opacity-40"
			{...props}
		>
			<Menu.RadioItemIndicator className="col-start-1">
				<Check size={15} aria-hidden="true" />
			</Menu.RadioItemIndicator>
			<span className="col-start-2 truncate">{children}</span>
		</Menu.RadioItem>
	);
}
