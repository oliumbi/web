import { Button as BaseButton } from "@base-ui/react/button";
import { Tooltip } from "@base-ui/react/tooltip";
import type { ComponentProps, ReactNode, Ref } from "react";
import { TooltipContent } from "./tooltip";

/*
 * The only button in the app. Variants follow design.oliumbi: Signal is the
 * single primary action per view, Default (secondary) inverts on hover, Ghost
 * is quiet, Link is an inline text action without horizontal padding, and
 * Danger is a destructive Default button in danger color.
 */

const variants = {
	primary:
		"border-accent bg-accent text-accent-fg enabled:hover:border-accent-hover enabled:hover:bg-accent-hover disabled:border-line-control disabled:bg-surface disabled:text-fg-muted disabled:opacity-100",
	secondary:
		"border-line-control bg-transparent text-fg enabled:hover:border-fg enabled:hover:bg-fg enabled:hover:text-bg disabled:opacity-40",
	ghost:
		"border-transparent bg-transparent text-fg-muted enabled:hover:bg-bg-subtle enabled:hover:text-fg disabled:opacity-40",
	link: "border-transparent bg-transparent text-accent-text enabled:hover:underline disabled:opacity-40",
	danger:
		"border-danger bg-transparent text-danger enabled:hover:bg-danger-subtle disabled:opacity-40",
} as const;

/* Both sizes keep the 44px control height; they differ only in horizontal
 * density. `link` never takes horizontal padding so it can sit flush with
 * text or a cell edge. */
const sizes = {
	sm: "min-h-11 px-3",
	md: "min-h-11 px-4",
} as const;

const base = [
	"inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border text-sm font-medium",
	"[transition:color,background-color,border-color_var(--duration-fast)_var(--ease-out)]",
	"enabled:active:translate-y-px enabled:active:opacity-(--opacity-active) disabled:cursor-not-allowed",
].join(" ");

export function buttonClassName({
	variant = "secondary",
	size = "md",
	className,
}: {
	variant?: keyof typeof variants;
	size?: keyof typeof sizes;
	className?: string;
} = {}) {
	return [
		base,
		variants[variant],
		variant === "link" ? "min-h-11 px-0" : sizes[size],
		className ?? "",
	].join(" ");
}

export function Button({
	variant = "secondary",
	size = "md",
	className,
	...props
}: ComponentProps<typeof BaseButton> & {
	variant?: keyof typeof variants;
	size?: keyof typeof sizes;
}) {
	return (
		<BaseButton
			className={
				typeof className === "function"
					? (state) =>
							buttonClassName({ variant, size, className: className(state) })
					: buttonClassName({ variant, size, className })
			}
			{...props}
		/>
	);
}

const iconButtonClass = [
	"inline-flex size-11 shrink-0 items-center justify-center rounded-sm",
	"text-fg-muted [transition:color,background-color_var(--duration-fast)_var(--ease-out)]",
	"enabled:hover:bg-bg-subtle enabled:hover:text-fg data-popup-open:bg-bg-subtle data-popup-open:text-fg",
	"enabled:active:translate-y-px enabled:active:opacity-(--opacity-active) disabled:cursor-not-allowed disabled:opacity-40",
].join(" ");

/*
 * Square 44px icon control with an accessible name and a Base UI tooltip.
 */
export function IconButton({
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
						<BaseButton
							{...(rest as ComponentProps<typeof BaseButton>)}
							ref={ref as Ref<HTMLButtonElement>}
							aria-label={label}
							className={[iconButtonClass, className ?? ""].join(" ")}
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

export { iconButtonClass };
