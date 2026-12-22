import { Switch } from "@base-ui/react/switch";
import { useId } from "react";

/*
 * The only switch. Binary settings (visible, published, reservable, account
 * active, role grants, notification channels) are on/off states, not
 * multi-select choices; Checkbox stays for multi-select lists.
 *
 * The visible track is compact — 36×20 with a 14px square thumb and 4px
 * corners — while the interactive root keeps a 44×44 target around it. The
 * focus ring hugs the track, not the invisible hit area. Checked is a neutral
 * inversion, never Signal.
 */

function SwitchControl({
	name,
	checked,
	onChange,
	disabled,
	ariaLabel,
	ariaLabelledBy,
	ariaDescribedBy,
}: {
	name?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	ariaLabel?: string;
	ariaLabelledBy?: string;
	ariaDescribedBy?: string;
}) {
	const trackClass = [
		"relative flex h-5 w-9 items-center rounded-sm border p-0.5",
		"transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out)]",
		checked
			? "border-fg bg-fg"
			: "border-line-control bg-transparent group-hover:border-fg-muted",
		"group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus",
	].join(" ");
	const thumbClass = [
		"block size-3.5 shrink-0 rounded-sm",
		"transition-[transform,background-color] duration-[var(--duration-fast)] ease-[var(--ease-out)]",
		checked ? "translate-x-4 bg-bg" : "bg-fg-muted",
	].join(" ");
	return (
		<Switch.Root
			name={name}
			checked={checked}
			disabled={disabled}
			onCheckedChange={(next) => onChange(Boolean(next))}
			aria-label={ariaLabel}
			aria-labelledby={ariaLabelledBy}
			aria-describedby={ariaDescribedBy}
			className="group inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
		>
			<span className={trackClass} aria-hidden="true">
				<Switch.Thumb className={thumbClass} />
			</span>
		</Switch.Root>
	);
}

/*
 * Labelled setting row. The default row pairs a label (and optional
 * description) with the switch on the trailing edge; `compact` puts the short
 * channel label beside the switch so several switches can share a grid column.
 * `ariaLabel` supplies the full spoken name when the visible label is only a
 * channel word such as "Im Studio".
 */
export function SwitchField({
	name,
	label,
	description,
	ariaLabel,
	checked,
	onChange,
	disabled,
	compact = false,
	className,
}: {
	name?: string;
	label: string;
	description?: string;
	ariaLabel?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
	compact?: boolean;
	className?: string;
}) {
	const labelId = useId();
	const descriptionId = useId();
	if (compact) {
		return (
			<span
				className={[
					"inline-flex min-h-11 items-center gap-2",
					className ?? "",
				].join(" ")}
			>
				<span className="text-xs leading-5 text-fg-muted">{label}</span>
				<SwitchControl
					name={name}
					checked={checked}
					disabled={disabled}
					onChange={onChange}
					ariaLabel={ariaLabel ?? label}
				/>
			</span>
		);
	}
	return (
		<div
			className={[
				"flex min-h-11 items-center justify-between gap-4",
				className ?? "",
			].join(" ")}
		>
			<span className="grid min-w-0 gap-0.5">
				<span id={labelId} className="text-sm leading-5 text-fg">
					{label}
				</span>
				{description ? (
					<span id={descriptionId} className="text-xs leading-5 text-fg-muted">
						{description}
					</span>
				) : null}
			</span>
			<SwitchControl
				name={name}
				checked={checked}
				disabled={disabled}
				onChange={onChange}
				ariaLabelledBy={labelId}
				ariaDescribedBy={description ? descriptionId : undefined}
			/>
		</div>
	);
}
