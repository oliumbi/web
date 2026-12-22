import { Toolbar } from "@base-ui/react/toolbar";
import { Tooltip } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactNode, Ref } from "react";
import { TooltipContent } from "./tooltip";

const toolbarButtonClass = [
	"inline-flex h-11 shrink-0 items-center justify-center rounded-sm",
	"text-fg-muted [transition:color,background-color_var(--duration-fast)_var(--ease-out)]",
	"enabled:hover:bg-bg-subtle enabled:hover:text-fg",
	"enabled:active:translate-y-px enabled:active:opacity-(--opacity-active) disabled:cursor-not-allowed disabled:opacity-40",
].join(" ");

/*
 * Editor toolbar on Base UI Toolbar: one tab stop with roving arrow-key focus,
 * 44px targets, and a tooltip per icon button. `preserveFocus` keeps the
 * selection in a sibling textarea while clicking commands. On narrow screens
 * the commands lay out as an even 4×2 grid; from sm up they sit in one row.
 */
export function ToolbarRoot({
	label,
	preserveFocus = false,
	className,
	children,
}: {
	label: string;
	preserveFocus?: boolean;
	className?: string;
	children: ReactNode;
}) {
	return (
		<Toolbar.Root
			aria-label={label}
			onMouseDown={
				preserveFocus ? (event) => event.preventDefault() : undefined
			}
			className={[
				"grid grid-cols-4 gap-0.5 rounded-t-sm border border-line-control bg-surface p-1 sm:flex sm:flex-wrap sm:items-center",
				className ?? "",
			].join(" ")}
		>
			{children}
		</Toolbar.Root>
	);
}

export function ToolbarButton({
	label,
	className,
	children,
	...props
}: Omit<ComponentProps<"button">, "ref"> & {
	label: string;
	children: ReactNode;
}) {
	return (
		<Tooltip.Root>
			<Tooltip.Trigger
				render={(triggerProps) => {
					const { ref, style: _style, ...rest } = triggerProps;
					return (
						<Toolbar.Button
							{...(rest as ComponentProps<typeof Toolbar.Button>)}
							ref={ref as Ref<HTMLButtonElement>}
							type="button"
							aria-label={label}
							className={[
								toolbarButtonClass,
								"w-full sm:w-11",
								className ?? "",
							].join(" ")}
						/>
					);
				}}
				{...props}
			>
				{children}
			</Tooltip.Trigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip.Root>
	);
}
