import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { m } from "@oliumbi/i18n/messages";
import { Minus, Plus } from "lucide-react";
import { type ReactNode, useId } from "react";
import {
	controlClass,
	createFieldValidate,
	FieldLabel,
	FieldMessage,
	FieldRoot,
} from "./field";

const stepperClass = [
	"inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-line-control bg-transparent text-fg-muted",
	"[transition:color,background-color,border-color_var(--duration-fast)_var(--ease-out)]",
	"enabled:hover:border-fg enabled:hover:bg-fg enabled:hover:text-bg",
	"enabled:active:translate-y-px enabled:active:opacity-(--opacity-active)",
	"disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-control disabled:hover:bg-transparent disabled:hover:text-fg-muted",
	"data-disabled:cursor-not-allowed data-disabled:opacity-40",
].join(" ");

/*
 * The only numeric input, built on Base UI NumberField: typing, arrow keys and
 * explicit minus/plus steppers (44px each) share one min/max/step contract.
 * Labels, German validation and the reserved error line come from the field
 * leaves; nullable fields pass null for "unlimited".
 */
export function NumberField({
	name,
	label,
	hint,
	value,
	onChange,
	nullable = false,
	min,
	max,
	step,
	required,
	disabled,
}: {
	name: string;
	label: string;
	hint?: ReactNode;
	value: number | null;
	onChange: (value: number | null) => void;
	nullable?: boolean;
	min?: number;
	max?: number;
	step?: number;
	required?: boolean;
	disabled?: boolean;
}) {
	const id = useId();
	const validate = createFieldValidate({ required, min, max });
	return (
		<FieldRoot name={name} validate={validate}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>
			<BaseNumberField.Root
				id={id}
				disabled={disabled}
				min={min}
				max={max}
				step={step}
				value={value === null || Number.isNaN(value) ? null : value}
				onValueChange={(next) =>
					onChange(next === null ? (nullable ? null : Number.NaN) : next)
				}
			>
				<BaseNumberField.Group className="flex items-stretch gap-2">
					<BaseNumberField.Input
						className={`${controlClass} flex-1 tabular-nums`}
					/>
					<span className="flex shrink-0 gap-2">
						<BaseNumberField.Decrement
							className={stepperClass}
							aria-label={m.studio_decrease()}
						>
							<Minus size={16} aria-hidden="true" />
						</BaseNumberField.Decrement>
						<BaseNumberField.Increment
							className={stepperClass}
							aria-label={m.studio_increase()}
						>
							<Plus size={16} aria-hidden="true" />
						</BaseNumberField.Increment>
					</span>
				</BaseNumberField.Group>
			</BaseNumberField.Root>
			<FieldMessage hint={hint} />
		</FieldRoot>
	);
}
