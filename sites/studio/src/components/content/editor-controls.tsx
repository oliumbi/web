import { m } from "@oliumbi/i18n/messages";
import type { ReactNode } from "react";
import { FieldLabel, FieldMessage, FieldRoot } from "../ui/field";
import { NumberField as NumberFieldLeaf } from "../ui/number-field";
import {
	SelectItem,
	SelectPanel,
	SelectRoot,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import { SwitchField } from "../ui/switch";
import { displayStatus } from "./display";

/* Binary content settings are switches, not checkboxes: visible, published,
 * reservable and leadership are on/off states that submit "on" when true. */
export function ToggleField({
	name,
	label,
	description,
	value,
	onChange,
}: {
	name: string;
	label: string;
	description?: string;
	value: boolean;
	onChange: (value: boolean) => void;
}) {
	return (
		<SwitchField
			name={name}
			label={label}
			description={description}
			checked={value}
			onChange={onChange}
		/>
	);
}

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
	return (
		<NumberFieldLeaf
			name={name}
			label={label}
			hint={hint}
			value={value}
			onChange={onChange}
			nullable={nullable}
			min={min}
			max={max}
			step={step}
			required={required}
			disabled={disabled}
		/>
	);
}

// Renders one workflow's own status vocabulary: each caller passes the states
// its workflow owns, so adding a state to one workflow never widens another
// workflow's editor (plan decision D4).
export function StatusField<Status extends string>({
	statuses,
	value,
	onChange,
}: {
	statuses: readonly Status[];
	value: Status;
	onChange: (value: Status) => void;
}) {
	return (
		<FieldRoot>
			<FieldLabel>{m.status()}</FieldLabel>
			<SelectRoot
				value={value}
				onValueChange={(next) => {
					const status = statuses.find((candidate) => candidate === next);
					if (status) onChange(status);
				}}
			>
				<SelectTrigger>
					<SelectValue>{displayStatus(value)}</SelectValue>
				</SelectTrigger>
				<SelectPanel>
					{statuses.map((status) => (
						<SelectItem
							key={status}
							value={status}
							label={displayStatus(status)}
						/>
					))}
				</SelectPanel>
			</SelectRoot>
			<FieldMessage />
		</FieldRoot>
	);
}
