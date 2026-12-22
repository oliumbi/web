import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import { type ReactNode, useId } from "react";

/*
 * The only checkbox. Checked is an inverted neutral, same as a Default
 * inversion, so Signal stays reserved for the primary action.
 *
 * Base UI renders the root as a `span[role=checkbox]` beside a hidden input,
 * not as a labelable control: the label is wired through `aria-labelledby`, and
 * a `<label>` wrapper would associate nothing. The root also exposes its state
 * as `data-*` attributes rather than a native `disabled`, which is what the
 * disabled styling below keys on.
 */
export function Checkbox({
	name,
	label,
	description,
	checked,
	onChange,
	disabled,
}: {
	name?: string;
	label: string;
	description?: ReactNode;
	checked: boolean;
	onChange: (checked: boolean) => void;
	disabled?: boolean;
}) {
	const labelId = useId();
	const descriptionId = useId();
	return (
		<div className="flex items-start gap-1 text-sm">
			<BaseCheckbox.Root
				name={name}
				checked={checked}
				disabled={disabled}
				onCheckedChange={(next) => onChange(Boolean(next))}
				aria-labelledby={labelId}
				aria-describedby={description ? descriptionId : undefined}
				className="group grid size-11 shrink-0 place-items-center rounded-sm border border-transparent bg-transparent data-disabled:cursor-not-allowed data-disabled:opacity-40"
			>
				<span className="grid size-5 place-items-center rounded-sm border border-line-control bg-bg group-data-checked:border-transparent group-data-checked:bg-fg">
					<BaseCheckbox.Indicator>
						<Check size={13} strokeWidth={3} className="text-bg" />
					</BaseCheckbox.Indicator>
				</span>
			</BaseCheckbox.Root>
			<span className="grid gap-1 py-3">
				<span id={labelId} className="text-fg">
					{label}
				</span>
				{description ? (
					<span id={descriptionId} className="font-mono text-xs text-fg-muted">
						{description}
					</span>
				) : null}
			</span>
		</div>
	);
}
