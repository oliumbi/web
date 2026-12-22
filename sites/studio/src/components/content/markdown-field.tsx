import { m } from "@oliumbi/i18n/messages";
import { SimpleMarkdown } from "@oliumbi/ui/simple-markdown";
import {
	Bold,
	Code,
	Eye,
	Heading2,
	Heading3,
	Italic,
	Link2,
	List,
	Pencil,
	Quote,
} from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "../ui/button";
import { Disclosure } from "../ui/disclosure";
import { FieldControl, FieldLabel, FieldMessage, FieldRoot } from "../ui/field";
import { Meta } from "../ui/text";
import { ToolbarButton, ToolbarRoot } from "../ui/toolbar";
import {
	insertLink,
	type MarkdownSelection,
	prefixLines,
	wrapSelection,
} from "./markdown-commands";

type MarkdownFieldProps = {
	name: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	rows?: number;
	required?: boolean;
	hint?: string;
};

/*
 * Long-form content source. The toolbar is intentionally the only command
 * surface: one marker per style, no HTML and no second syntax. It is a Base UI
 * Toolbar (one tab stop, arrow keys between commands) with a tooltip per icon;
 * the syntax reference is a quiet Base UI Collapsible so the editor stays calm.
 */
export function MarkdownField({
	name,
	label,
	value,
	onChange,
	rows = 18,
	required,
	hint,
}: MarkdownFieldProps) {
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const [preview, setPreview] = useState(false);

	const apply = (command: (state: MarkdownSelection) => MarkdownSelection) => {
		const textarea = textareaRef.current;
		if (!textarea) return;
		const next = command({
			value,
			start: textarea.selectionStart,
			end: textarea.selectionEnd,
		});
		onChange(next.value);
		requestAnimationFrame(() => {
			textarea.focus();
			textarea.setSelectionRange(next.start, next.end);
		});
	};

	return (
		<FieldRoot
			name={name}
			validate={(value) =>
				required && String(value ?? "").trim() === ""
					? m.validation_required()
					: null
			}
		>
			<div className="flex items-center justify-between gap-2">
				<FieldLabel>{label}</FieldLabel>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="-mr-3"
					aria-pressed={preview}
					onClick={() => setPreview((current) => !current)}
				>
					{preview ? (
						<Pencil size={16} aria-hidden="true" />
					) : (
						<Eye size={16} aria-hidden="true" />
					)}
					{preview
						? m.studio_markdown_preview_hide()
						: m.studio_markdown_preview()}
				</Button>
			</div>
			<div className="grid">
				<ToolbarRoot
					label={m.studio_markdown_toolbar()}
					preserveFocus
					className="rounded-b-none border-b-0"
				>
					<ToolbarButton
						label={m.studio_markdown_bold()}
						onClick={() => apply((state) => wrapSelection(state, "*", "fett"))}
					>
						<Bold size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_italic()}
						onClick={() =>
							apply((state) => wrapSelection(state, "_", "kursiv"))
						}
					>
						<Italic size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_link()}
						onClick={() => apply(insertLink)}
					>
						<Link2 size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_heading2()}
						onClick={() => apply((state) => prefixLines(state, "## "))}
					>
						<Heading2 size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_heading3()}
						onClick={() => apply((state) => prefixLines(state, "### "))}
					>
						<Heading3 size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_list()}
						onClick={() => apply((state) => prefixLines(state, "- "))}
					>
						<List size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_quote()}
						onClick={() => apply((state) => prefixLines(state, "> "))}
					>
						<Quote size={16} aria-hidden="true" />
					</ToolbarButton>
					<ToolbarButton
						label={m.studio_markdown_code()}
						onClick={() => apply((state) => wrapSelection(state, "`", "Code"))}
					>
						<Code size={16} aria-hidden="true" />
					</ToolbarButton>
				</ToolbarRoot>
				<FieldControl
					ref={textareaRef}
					render={<textarea rows={rows} />}
					value={value}
					required={required}
					onChange={(event) => onChange(event.target.value)}
					className="rounded-t-none border-t-0 font-mono leading-6"
				/>
			</div>
			{preview ? (
				<div className="grid gap-2">
					<Meta>{m.studio_markdown_preview()}</Meta>
					<div className="rounded-sm border border-line bg-bg-subtle p-4">
						{value.trim() ? (
							<SimpleMarkdown value={value} className="studio-markdown" />
						) : (
							<p className="text-xs text-fg-muted">
								{m.studio_markdown_empty()}
							</p>
						)}
					</div>
				</div>
			) : null}
			<FieldMessage hint={hint ?? m.studio_markdown_hint()} />
			<Disclosure title={m.studio_markdown_help()}>
				<div className="grid gap-2">
					<pre className="whitespace-pre-wrap rounded-sm border border-line bg-bg-subtle p-3 font-mono text-xs leading-5">
						{m.studio_markdown_help_examples()}
					</pre>
					<p>{m.studio_markdown_help_note()}</p>
				</div>
			</Disclosure>
		</FieldRoot>
	);
}
