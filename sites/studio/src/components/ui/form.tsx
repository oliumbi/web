import { Fieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import type { ComponentProps, ReactNode } from "react";

/*
 * The record create/edit layout: a two-column grid on wide screens — the
 * field column and a 17rem action rail separated by a hairline and a 32px
 * gutter. Both columns start on the same top line; the rail is sticky so the
 * primary action and context actions stay adjacent to the fields while the
 * record scrolls. Below xl the rail stacks under the fields with a top rule.
 *
 * Fields are deliberately one per row. A two column grid makes the reading
 * order zig-zag across rows and pairs fields by position rather than meaning.
 */

export function Form({ children, ...props }: ComponentProps<typeof BaseForm>) {
	return (
		<BaseForm
			className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start"
			{...props}
		>
			{children}
		</BaseForm>
	);
}

export function FormFields({
	disabled,
	children,
}: {
	disabled?: boolean;
	children: ReactNode;
}) {
	return (
		<Fieldset.Root
			disabled={disabled}
			className="grid w-full min-w-0 max-w-3xl content-start gap-5 xl:max-w-none"
		>
			{children}
		</Fieldset.Root>
	);
}

export function FormActions({ children }: { children: ReactNode }) {
	return (
		<aside className="grid w-full max-w-3xl content-start gap-4 border-t border-line pt-6 xl:sticky xl:top-24 xl:max-w-none xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
			{children}
		</aside>
	);
}
