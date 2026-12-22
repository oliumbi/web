import type { ComponentProps, CSSProperties } from "react";
import { DayPicker, type DropdownProps } from "react-day-picker";
import "react-day-picker/style.css";
import { ChevronDown } from "lucide-react";
import "./calendar.css";

/* Day Picker owns its calendar variables; the scoped stylesheet supplies the
 * state treatments that its variables alone cannot express. The picker is a
 * dense overlay grid: 36px day cells, compact header controls and clean
 * spacing without a full cell lattice. */
const theme = {
	"--rdp-accent-color": "var(--fg)",
	"--rdp-accent-background-color": "var(--surface)",
	"--rdp-color": "var(--fg)",
	"--rdp-outline": "2px solid var(--focus)",
	"--rdp-disabled-color": "var(--fg-subtle)",
	"--rdp-day-width": "36px",
	"--rdp-day-height": "36px",
	"--rdp-day_button-width": "36px",
	"--rdp-day_button-height": "36px",
	"--rdp-day_button-border-radius": "var(--radius-sm)",
	"--rdp-day_button-border": "1px solid transparent",
	"--rdp-selected-border": "1px solid var(--fg)",
	"--rdp-nav-button-width": "36px",
	"--rdp-nav-button-height": "36px",
	"--rdp-nav-height": "36px",
	"--rdp-outside-opacity": "1",
	"--rdp-weekday-opacity": "1",
	"--rdp-weekday-padding": "0 0 6px",
} as CSSProperties;

/*
 * The month and year jump targets. Day Picker's default is a transparent native
 * select under a text label: the label's width follows the month name and the
 * native popup ignores the Studio palette. This select is visible, fixed-width
 * and inherits `color-scheme: dark` from the page.
 */
function CalendarDropdown({ options, ...selectProps }: DropdownProps) {
	// Month values are 0-11; the year list starts in the past. This avoids
	// depending on Day Picker's (translated) aria label.
	const isYear = (options?.[0]?.value ?? 0) > 31;

	return (
		<span className="relative inline-flex items-center">
			<select
				{...selectProps}
				className={[
					"h-9 appearance-none rounded-sm border border-transparent bg-transparent text-sm font-semibold text-fg",
					"pl-2 pr-6 transition-colors hover:border-line-control hover:bg-bg-subtle",
					"focus:border-accent focus:bg-bg-subtle focus:outline-2 focus:outline-offset-2 focus:outline-focus",
					isYear ? "w-[4.25rem]" : "w-[6.5rem]",
				].join(" ")}
			>
				{options?.map((option) => (
					<option
						key={option.value}
						value={option.value}
						disabled={option.disabled}
					>
						{option.label}
					</option>
				))}
			</select>
			<ChevronDown
				size={14}
				className="pointer-events-none absolute right-1.5 text-fg-muted"
				aria-hidden="true"
			/>
		</span>
	);
}

export function Calendar({
	components,
	...props
}: ComponentProps<typeof DayPicker>) {
	return (
		<div className="text-sm">
			<DayPicker
				{...props}
				components={{ Dropdown: CalendarDropdown, ...components }}
				className="studio-calendar"
				style={theme}
			/>
		</div>
	);
}
