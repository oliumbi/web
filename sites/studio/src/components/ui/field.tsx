import { Field } from "@base-ui/react/field";
import { m } from "@oliumbi/i18n/messages";
import type { ComponentProps, ReactNode } from "react";

/*
 * The shape of every editable row: label above, control, then a message slot
 * that is always the same height so validation never shifts what is below it.
 * Labels are mono, uppercase and tracked; boundaries use the opaque
 * --line-control token so they clear 3:1 on every surface.
 *
 * Native constraint attributes are stripped from the control and translated
 * into German Base UI validation messages instead: Chromium renders native
 * validationMessage in the browser's UI language, which would mix English into
 * the German chrome. `createFieldValidate` owns that translation.
 *
 * `controlClass` is exported because a select trigger is a different component
 * from a text control but must look identical; sharing the string is what keeps
 * them from drifting.
 */

export const controlClass =
	"min-h-11 w-full rounded-sm border border-line-control bg-bg px-3 py-2 text-sm font-normal tracking-normal text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-muted focus:border-accent focus:outline-2 focus:outline-offset-2 focus:outline-focus aria-invalid:border-danger data-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-40";

export const labelClass =
	"font-mono text-xs font-medium uppercase tracking-label text-fg-muted";

export interface FieldConstraints {
	required?: boolean;
	pattern?: string;
	minLength?: number;
	maxLength?: number;
	min?: number | string;
	max?: number | string;
	type?: string;
}

/* Translated validity rules for Base UI Field.Root. Empty optional fields pass;
 * required, email, pattern, length and numeric bounds return one clear German
 * message. The desktop form validates with the same rules in Zod on submit. */
export function createFieldValidate(constraints: FieldConstraints) {
	const { required, pattern, minLength, maxLength, min, max, type } =
		constraints;
	return (value: unknown): string | null => {
		const text = value === null || value === undefined ? "" : String(value);
		if (required && text.trim() === "") return m.validation_required();
		if (text === "") return null;
		if (minLength !== undefined && text.length < minLength) {
			return m.validation_too_short();
		}
		if (maxLength !== undefined && text.length > maxLength) {
			return m.validation_too_long();
		}
		if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
			return m.validation_email();
		}
		if (pattern) {
			try {
				if (!new RegExp(`^(?:${pattern})$`).test(text)) {
					return m.validation_invalid();
				}
			} catch {
				// A malformed caller pattern is ignored here; the server/Zod schema
				// still own the real contract.
			}
		}
		if (type === "number" || min !== undefined || max !== undefined) {
			const numeric = Number(text);
			if (!Number.isFinite(numeric)) return m.validation_invalid();
			if (min !== undefined && numeric < Number(min))
				return m.validation_range();
			if (max !== undefined && numeric > Number(max))
				return m.validation_range();
		}
		return null;
	};
}

/* The identity password policy translated for German Base UI field errors. */
export function validatePassword(value: unknown): string | null {
	const text = value === null || value === undefined ? "" : String(value);
	if (text === "") return null;
	if (
		Array.from(text).length < 10 ||
		new TextEncoder().encode(text).length > 72 ||
		!/\p{Lu}/u.test(text) ||
		!/\p{Ll}/u.test(text) ||
		!/\p{Nd}/u.test(text)
	) {
		return m.validation_password();
	}
	return null;
}

const NATIVE_CONSTRAINTS = [
	"required",
	"pattern",
	"minLength",
	"min",
	"max",
	"step",
] as const;

/* Removes HTML constraint attributes that would produce browser-language
 * validation messages, keeping the remaining control props intact. */
export function stripConstraintProps(input: Record<string, unknown>) {
	const props = { ...input };
	const required = Boolean(props.required);
	for (const key of NATIVE_CONSTRAINTS) delete props[key];
	return { required, props };
}

export function FieldRoot({
	children,
	className,
	...props
}: ComponentProps<typeof Field.Root>) {
	return (
		<Field.Root
			{...props}
			className={[
				"grid content-start items-start gap-2 text-sm",
				className ?? "",
			].join(" ")}
		>
			{children}
		</Field.Root>
	);
}

export function FieldLabel({
	children,
	...props
}: ComponentProps<typeof Field.Label>) {
	return (
		<Field.Label className={labelClass} {...props}>
			{children}
		</Field.Label>
	);
}

export function FieldControl({
	className,
	...all
}: ComponentProps<typeof Field.Control>) {
	const { required, props } = stripConstraintProps(
		all as Record<string, unknown>,
	);
	const ariaRequired =
		(props["aria-required"] as boolean | undefined) ?? (required || undefined);
	return (
		<Field.Control
			{...(props as ComponentProps<typeof Field.Control>)}
			aria-required={ariaRequired || undefined}
			className={(state) =>
				[
					controlClass,
					typeof className === "function"
						? className(state)
						: (className ?? ""),
				].join(" ")
			}
		/>
	);
}

/*
 * A plain input with the same control shape. Use this instead of `FieldControl`
 * when the caller must own the element's `id`: Base UI's Field.Control generates
 * its own, which silently breaks an explicit label association.
 */
export function FieldInput({ className, ...all }: ComponentProps<"input">) {
	const { required, props } = stripConstraintProps(
		all as Record<string, unknown>,
	);
	const ariaRequired =
		(props["aria-required"] as boolean | undefined) ?? (required || undefined);
	return (
		<input
			{...(props as ComponentProps<"input">)}
			aria-required={ariaRequired || undefined}
			className={[controlClass, className ?? ""].join(" ")}
		/>
	);
}

/* The hint sits directly under the control so it reads as part of its field;
 * the error line below it reserves one line at all times and stays invisible
 * while valid (Field.Error renders nothing), so an error appearing never moves
 * the fields, buttons or sections below. Search fields pass reserveMessage
 * false: they carry no validation rules and skip the empty line entirely. */
export function FieldMessage({
	hint,
	reserve = true,
}: {
	hint?: ReactNode;
	reserve?: boolean;
}) {
	if (!hint && !reserve) return null;
	return (
		<div className="grid gap-1">
			{hint ? <p className="text-xs leading-4 text-fg-muted">{hint}</p> : null}
			{reserve ? (
				<div className="min-h-5">
					<Field.Error className="field-error text-xs leading-4 text-danger" />
				</div>
			) : null}
		</div>
	);
}
