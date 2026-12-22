import type { ComponentProps, ReactNode } from "react";
import {
	createFieldValidate,
	FieldControl,
	FieldLabel,
	FieldMessage,
	FieldRoot,
	stripConstraintProps,
	validatePassword,
} from "./field";

/*
 * The only single-line and multi-line text entry. Use `render` for a textarea.
 * Constraint props (required, pattern, length, bounds) become German Base UI
 * validation messages through Field.Root; the native attributes are stripped
 * so the browser's own language never leaks into the form. A caller can add a
 * cross-field rule through `validate` (for example a confirmation field that
 * must equal its password); it runs after the field's own constraints.
 */
export function TextField({
	label,
	name,
	hint,
	className,
	validate,
	reserveMessage = true,
	...all
}: Omit<ComponentProps<typeof FieldControl>, "validate"> & {
	label: string;
	name: string;
	hint?: ReactNode;
	reserveMessage?: boolean;
	validate?: (
		value: unknown,
		formValues: Record<string, unknown>,
	) => string | null | undefined;
}) {
	const required = Boolean(all.required);
	const constraintValidate = createFieldValidate(all);
	const isEmail = all.type === "email";
	const { props } = stripConstraintProps(all as Record<string, unknown>);
	const controlProps = props as ComponentProps<typeof FieldControl>;
	return (
		<FieldRoot
			name={name}
			validate={(value, formValues) =>
				constraintValidate(value) ??
				(validate
					? validate(value, formValues as Record<string, unknown>)
					: null) ??
				null
			}
		>
			<FieldLabel>{label}</FieldLabel>
			<FieldControl
				{...controlProps}
				className={className}
				type={isEmail ? "text" : controlProps.type}
				inputMode={controlProps.inputMode ?? (isEmail ? "email" : undefined)}
				aria-required={required || undefined}
			/>
			<FieldMessage hint={hint} reserve={reserveMessage} />
		</FieldRoot>
	);
}

export { validatePassword };
