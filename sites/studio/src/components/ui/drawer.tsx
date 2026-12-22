import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./button";

/*
 * Off-canvas panel for small screens. Mirrors the rail: same 16rem width,
 * same base canvas and header height, same navigation inside.
 */

export function Drawer({
	open,
	onOpenChange,
	title,
	children,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	children: ReactNode;
}) {
	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-[var(--z-overlay)] bg-scrim" />
				<Dialog.Popup className="overlay-reveal fixed inset-y-0 left-0 z-[var(--z-modal)] flex w-64 max-w-[calc(100vw-3rem)] flex-col overflow-y-auto border-r border-line-strong bg-bg">
					<Dialog.Title className="sr-only">{title}</Dialog.Title>
					{children}
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

export function DrawerClose({ label }: { label: string }) {
	return (
		<Dialog.Close
			render={
				<IconButton label={label}>
					<X size={18} aria-hidden="true" />
				</IconButton>
			}
		/>
	);
}
