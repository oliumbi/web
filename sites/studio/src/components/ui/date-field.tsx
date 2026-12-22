import { m } from "@oliumbi/i18n/messages";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { CalendarDays } from "lucide-react";
import { useEffect, useId, useState } from "react";
import {
	changeDateInputDay,
	changeDateInputTime,
	isValidTime,
	parseDateInput,
} from "../../model/date-input";
import { studioTimeZone } from "../../model/dates";
import { Calendar } from "./calendar";
import { FieldLabel, FieldMessage, FieldRoot } from "./field";
import { PopoverPanel, PopoverRoot, PopoverTrigger } from "./popover";

// Content can be old (published stories) and scheduled ahead (events,
// promotions), so the jump targets span more than the picker's default year.
const firstMonth = new Date(1900, 0, 1);
const lastMonth = new Date(new Date().getFullYear() + 10, 11, 31);

/*
 * One date (or date + time) control. The trigger shows the chosen value; the
 * compact popover holds the dense calendar grid plus, when `includeTime` is
 * set, a time row inside the same overlay instead of a second field beside
 * the date. Nullable dates offer a clear action in the footer.
 */
export function DateField({
	name,
	label,
	includeTime = false,
	nullable = false,
	value,
	onChange,
}: {
	name: string;
	label: string;
	includeTime?: boolean;
	nullable?: boolean;
	value: string | null;
	onChange: (value: string | null) => void;
}) {
	const controlId = useId();
	const timeId = useId();
	const [open, setOpen] = useState(false);
	const selected = parseDateInput(value, includeTime);
	const [timeDraft, setTimeDraft] = useState(() =>
		selected ? format(selected, "HH:mm") : "09:00",
	);
	useEffect(() => {
		if (open) return;
		const parsed = parseDateInput(value, includeTime);
		setTimeDraft(parsed ? format(parsed, "HH:mm") : "09:00");
	}, [open, value, includeTime]);
	const displayLabel = selected
		? format(selected, includeTime ? "dd. MMMM yyyy, HH:mm" : "dd. MMMM yyyy", {
				locale: de,
			})
		: m.studio_date_choose();

	const selectDate = (next: Date | undefined) => {
		if (!next) {
			if (nullable) {
				onChange(null);
				setOpen(false);
			}
			return;
		}
		const dayValue = changeDateInputDay(next, includeTime, selected);
		const effectiveTime = isValidTime(timeDraft)
			? timeDraft
			: selected
				? format(selected, "HH:mm")
				: "09:00";
		onChange(
			includeTime
				? changeDateInputTime(effectiveTime, parseDateInput(dayValue, true))
				: dayValue,
		);
		if (!includeTime) setOpen(false);
	};

	const selectTime = (time: string) => {
		setTimeDraft(time);
		if (!isValidTime(time)) return;
		if (selected) onChange(changeDateInputTime(time, selected));
	};

	return (
		<FieldRoot name={name}>
			<FieldLabel htmlFor={controlId}>{label}</FieldLabel>
			<PopoverRoot open={open} onOpenChange={setOpen}>
				<PopoverTrigger id={controlId}>
					<CalendarDays
						size={16}
						className="shrink-0 text-fg-muted"
						aria-hidden="true"
					/>
					<span className="truncate">{displayLabel}</span>
				</PopoverTrigger>
				<PopoverPanel>
					<Calendar
						mode="single"
						timeZone={studioTimeZone}
						selected={selected}
						defaultMonth={selected}
						onSelect={selectDate}
						locale={de}
						showOutsideDays
						// Six rows in every month keep the popover height fixed.
						fixedWeeks
						// Month and year dropdowns replace stepping through
						// months one at a time.
						captionLayout="dropdown"
						navLayout="around"
						startMonth={firstMonth}
						endMonth={lastMonth}
					/>
					{includeTime || (nullable && selected) ? (
						<div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
							{includeTime ? (
								<label htmlFor={timeId} className="flex items-center gap-2">
									<span className="font-mono text-2xs font-medium uppercase tracking-label text-fg-muted">
										{m.studio_time()}
									</span>
									<input
										id={timeId}
										type="text"
										inputMode="numeric"
										maxLength={5}
										placeholder="09:00"
										value={timeDraft}
										onChange={(event) => selectTime(event.target.value)}
										className="h-11 w-20 rounded-sm border border-line-control bg-bg px-2 text-center font-mono text-sm tabular-nums text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-muted focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-focus"
									/>
								</label>
							) : (
								<span />
							)}
							<span className="flex items-center gap-1">
								{nullable && selected ? (
									<button
										type="button"
										onClick={() => {
											onChange(null);
											setOpen(false);
										}}
										className="h-11 rounded-sm px-2 text-xs text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg"
									>
										{m.studio_date_clear()}
									</button>
								) : null}
								{includeTime ? (
									<button
										type="button"
										onClick={() => setOpen(false)}
										className="h-11 rounded-sm px-2 text-xs font-medium text-fg transition-colors hover:bg-bg-subtle"
									>
										{m.studio_date_done()}
									</button>
								) : null}
							</span>
						</div>
					) : null}
				</PopoverPanel>
			</PopoverRoot>
			<FieldMessage />
		</FieldRoot>
	);
}
