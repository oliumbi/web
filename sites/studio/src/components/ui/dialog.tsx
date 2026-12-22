import { AlertDialog } from "@base-ui/react/alert-dialog";
import { Dialog } from "@base-ui/react/dialog";
import { m } from "@oliumbi/i18n/messages";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode, Ref } from "react";
import { tileClass } from "./action-tile";
import { IconButton } from "./button";
import { controlClass } from "./field";
import {
	type DialogSize,
	dialogFrameClass,
	dialogSizes,
	overlayPopupClass,
} from "./overlay";

/*
 * One modal system for both shapes: the alert for destructive confirmations
 * and the general dialog for content that needs room (an image picker, an
 * upload form). Both share the same raised surface, hairline frame, size
 * scale, 24px horizontal grid and header/body/footer rhythm, so the title,
 * body content and footer actions always line up on the same edges.
 */

const titleClass = "text-xl font-semibold tracking-heading text-fg";
const descriptionClass = "text-sm leading-6 text-fg-muted";
const headerClass = "border-b border-line px-6 py-5";
const footerClass =
	"flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4";

export function ConfirmDialog({
	open,
	onOpenChange,
	title,
	description,
	feedback,
	actions,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description?: ReactNode;
	feedback?: ReactNode;
	actions: ReactNode;
}) {
	return (
		<AlertDialog.Root open={open} onOpenChange={onOpenChange}>
			<AlertDialog.Portal>
				<AlertDialog.Backdrop className="fixed inset-0 z-[var(--z-overlay)] bg-scrim" />
				<AlertDialog.Popup
					className={[overlayPopupClass, dialogFrameClass, dialogSizes.sm].join(
						" ",
					)}
				>
					<div className="grid gap-3 px-6 py-5">
						<div className="grid gap-1">
							<AlertDialog.Title className={titleClass}>
								{title}
							</AlertDialog.Title>
							{description ? (
								<AlertDialog.Description className={descriptionClass}>
									{description}
								</AlertDialog.Description>
							) : null}
						</div>
						{feedback ? <div>{feedback}</div> : null}
					</div>
					<footer className={footerClass}>{actions}</footer>
				</AlertDialog.Popup>
			</AlertDialog.Portal>
		</AlertDialog.Root>
	);
}

export function DialogRoot({
	children,
	...props
}: ComponentProps<typeof Dialog.Root>) {
	return <Dialog.Root {...props}>{children}</Dialog.Root>;
}

const triggerVariants = {
	control: `${controlClass} flex items-center gap-3 text-left data-popup-open:border-accent`,
	tile: [tileClass, "data-popup-open:border-accent"].join(" "),
} as const;

export function DialogTrigger({
	variant = "control",
	className,
	children,
	...props
}: ComponentProps<typeof Dialog.Trigger> & {
	variant?: keyof typeof triggerVariants;
}) {
	return (
		<Dialog.Trigger
			className={[triggerVariants[variant], className ?? ""].join(" ")}
			{...props}
		>
			{children}
		</Dialog.Trigger>
	);
}

export function DialogClose({ label }: { label: string }) {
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

/*
 * The panel owns the fixed header and the scroll area, so a long grid cannot
 * push the title or the close control out of reach. `bodyRef` lets a caller
 * observe the scroll position (infinite asset loading). `size` picks from the
 * shared modal scale; `footer` is a row of actions, not a wrapper element.
 */
export function DialogPanel({
	title,
	description,
	children,
	footer,
	bodyRef,
	size = "md",
}: {
	title: ReactNode;
	description?: ReactNode;
	children: ReactNode;
	footer?: ReactNode;
	bodyRef?: Ref<HTMLDivElement>;
	size?: DialogSize;
}) {
	return (
		<Dialog.Portal>
			<Dialog.Backdrop className="fixed inset-0 z-[var(--z-overlay)] bg-scrim" />
			<Dialog.Popup
				className={[
					overlayPopupClass,
					dialogFrameClass,
					"max-h-[min(88dvh,56rem)]",
					dialogSizes[size],
				].join(" ")}
			>
				<header
					className={`flex items-start justify-between gap-4 ${headerClass}`}
				>
					<div className="grid min-w-0 gap-1">
						<Dialog.Title className={titleClass}>{title}</Dialog.Title>
						{description ? (
							<Dialog.Description className={descriptionClass}>
								{description}
							</Dialog.Description>
						) : null}
					</div>
					<DialogClose label={m.close()} />
				</header>
				<div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
					{children}
				</div>
				{footer ? <footer className={footerClass}>{footer}</footer> : null}
			</Dialog.Popup>
		</Dialog.Portal>
	);
}
