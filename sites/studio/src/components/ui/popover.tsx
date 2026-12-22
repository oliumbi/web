import { Popover } from "@base-ui/react/popover";
import type { ComponentProps, ReactNode } from "react";
import { controlClass } from "./field";
import {
	overlayCollisionPadding,
	overlayOffset,
	overlayPopupClass,
	overlayPositionerClass,
} from "./overlay";

/*
 * Anchored panel. The trigger reuses the text control shape so a date field is
 * the same height as a text field next to it; the surface uses the shared
 * overlay geometry and a 16px inner padding.
 */

export function PopoverRoot({
	children,
	...props
}: ComponentProps<typeof Popover.Root>) {
	return <Popover.Root {...props}>{children}</Popover.Root>;
}

export function PopoverTrigger({
	children,
	...props
}: ComponentProps<typeof Popover.Trigger>) {
	return (
		<Popover.Trigger
			className={`${controlClass} flex items-center gap-3 text-left data-popup-open:border-accent`}
			{...props}
		>
			{children}
		</Popover.Trigger>
	);
}

export function PopoverPanel({ children }: { children: ReactNode }) {
	return (
		<Popover.Portal>
			<Popover.Positioner
				className={overlayPositionerClass}
				sideOffset={overlayOffset}
				collisionPadding={overlayCollisionPadding}
			>
				<Popover.Popup className={`${overlayPopupClass} p-4`}>
					{children}
				</Popover.Popup>
			</Popover.Positioner>
		</Popover.Portal>
	);
}
