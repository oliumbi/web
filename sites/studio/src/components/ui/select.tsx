import { Select } from "@base-ui/react/select";
import type { ComponentProps, ReactNode } from "react";
import { controlClass } from "./field";
import {
	overlayItemClass,
	overlayOffset,
	overlayPopupClass,
	overlayPositionerClass,
} from "./overlay";

/*
 * The only dropdown-with-selection. Its trigger reuses the text control shape
 * so an editable row looks the same whichever control fills it; the popup
 * shares the overlay surface, item height and trigger offset with menus.
 *
 * `label` is the text the trigger shows when this item is chosen; `prefix` is
 * optional decoration such as a thumbnail.
 */

export function SelectRoot({
	children,
	...props
}: ComponentProps<typeof Select.Root>) {
	return <Select.Root {...props}>{children}</Select.Root>;
}

export function SelectTrigger({
	children,
	...props
}: ComponentProps<typeof Select.Trigger>) {
	return (
		<Select.Trigger
			className={`${controlClass} flex items-center gap-3 text-left data-popup-open:border-accent`}
			{...props}
		>
			{children}
		</Select.Trigger>
	);
}

export function SelectValue(props: ComponentProps<typeof Select.Value>) {
	return <Select.Value {...props} />;
}

export function SelectPanel({ children }: { children: ReactNode }) {
	return (
		<Select.Portal>
			<Select.Positioner
				className={overlayPositionerClass}
				sideOffset={overlayOffset}
				align="start"
				alignItemWithTrigger={false}
				collisionPadding={0}
			>
				<Select.Popup
					className={`${overlayPopupClass} max-h-80 w-[var(--anchor-width)] min-w-0 overflow-y-auto p-1`}
				>
					{children}
				</Select.Popup>
			</Select.Positioner>
		</Select.Portal>
	);
}

type SelectItemProps = Omit<
	ComponentProps<typeof Select.Item>,
	"children" | "label" | "prefix"
>;

export function SelectItem({
	label,
	prefix,
	...props
}: SelectItemProps & {
	label: ReactNode;
	prefix?: ReactNode;
}) {
	return (
		<Select.Item className={overlayItemClass} {...props}>
			{prefix}
			<span className="min-w-0 flex-1 truncate">
				<Select.ItemText>{label}</Select.ItemText>
			</span>
		</Select.Item>
	);
}
