import { Toggle } from "@base-ui/react/toggle";
import type { ComponentProps, ReactNode } from "react";
import { metaClass } from "./text";

/* Filter chips are Base UI Toggles: controlled `pressed` state, aria-pressed
 * and data-pressed attributes come from the primitive. Selected stays neutral
 * (inversion) except the failure filter, which carries the danger hue. */

const tones = {
	neutral: "",
	danger: "text-danger",
} as const;

const states = {
	idle: "border-line-control bg-transparent enabled:hover:border-fg-muted",
	selectedNeutral: "border-fg bg-fg text-bg",
	selectedDanger: "border-danger bg-danger-subtle text-danger",
} as const;

export function FilterChip({
	tone = "neutral",
	selected = false,
	children,
	...props
}: Omit<ComponentProps<typeof Toggle>, "pressed"> & {
	tone?: keyof typeof tones;
	selected?: boolean;
	children: ReactNode;
}) {
	const selectedState =
		tone === "danger" ? states.selectedDanger : states.selectedNeutral;
	return (
		<Toggle
			{...props}
			pressed={selected}
			className={[
				"inline-flex min-h-11 items-center rounded-sm border px-4 py-2 text-left transition-colors",
				metaClass,
				"enabled:active:translate-y-px enabled:active:opacity-(--opacity-active)",
				tones[tone],
				selected ? selectedState : states.idle,
			].join(" ")}
		>
			{children}
		</Toggle>
	);
}
