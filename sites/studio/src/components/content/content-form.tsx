import { m } from "@oliumbi/i18n/messages";
import { useBlocker } from "@tanstack/react-router";
import { createContext, type ReactNode, useContext, useState } from "react";
import { flushSync } from "react-dom";
import type { z } from "zod";
import { studioValidationMessage } from "../../model/validation";
import { Alert } from "../ui/alert";
import { Button } from "../ui/button";
import { Form, FormActions, FormFields } from "../ui/form";
import { Meta } from "../ui/text";
import { DiscardChangesDialog } from "./discard-changes-dialog";

export interface EditorFieldsProps<Input> {
	values: Input;
	onChange: <Name extends keyof Input>(name: Name, value: Input[Name]) => void;
	onPendingChange: (pending: boolean) => void;
}

export interface ContentEditor<Row, Input> {
	schema: z.ZodType<Input>;
	initialValues: () => Input;
	valuesFromRecord: (record: Row) => Input;
	renderFields: (props: EditorFieldsProps<Input>) => ReactNode;
}

interface ContentFormImageUpload {
	// Persist an uploaded image into an existing entry immediately, without
	// requiring the separate Save action. New entries have no row to update yet.
	persistUploadedImage: (imageId: string) => Promise<void>;
}

const ContentFormImageUploadContext =
	createContext<ContentFormImageUpload | null>(null);

export function useContentFormImageUpload() {
	return useContext(ContentFormImageUploadContext)?.persistUploadedImage;
}

export function ContentForm<Row, Input>({
	editor,
	record,
	pending,
	error,
	conflict,
	saved,
	sideActions,
	dangerActions,
	onSave,
	onPersist,
	onReload,
	onClose,
}: {
	editor: ContentEditor<Row, Input>;
	record: Row | null;
	pending: boolean;
	error: boolean;
	conflict: boolean;
	saved: boolean;
	sideActions?: ReactNode;
	dangerActions?: ReactNode;
	onSave: (values: Input) => void | Promise<void>;
	onPersist: (values: Input) => Promise<unknown>;
	onReload: () => void;
	onClose: () => void;
}) {
	const [values, setValues] = useState(() =>
		record ? editor.valuesFromRecord(record) : editor.initialValues(),
	);
	const [validation, setValidation] = useState("");
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [edited, setEdited] = useState(false);
	const [uploadPending, setUploadPending] = useState(false);
	const [confirmClose, setConfirmClose] = useState(false);
	const navigationBlocker = useBlocker({
		shouldBlockFn: () => edited,
		enableBeforeUnload: () => edited && !pending,
		// A successful save remounts the editor. Do not mistake its navigation for
		// an unrelated attempt to discard the submitted values.
		disabled: pending,
		withResolver: true,
	});

	const onChange: EditorFieldsProps<Input>["onChange"] = (name, value) => {
		setValues((previous) => ({ ...previous, [name]: value }));
		setEdited(true);
		setValidation("");
		setFieldErrors((previous) => {
			const key = String(name);
			if (!(key in previous)) return previous;
			const next = { ...previous };
			delete next[key];
			return next;
		});
	};
	const validate = (candidate: Input): Input | null => {
		const result = editor.schema.safeParse(candidate);
		if (result.success) {
			setFieldErrors({});
			setValidation("");
			return result.data;
		}
		const nextErrors: Record<string, string> = {};
		const unmatched: string[] = [];
		for (const issue of result.error.issues) {
			const message = studioValidationMessage(issue);
			const field = issue.path.length > 0 ? String(issue.path[0]) : "";
			if (field && !(field in nextErrors)) {
				nextErrors[field] = message;
			} else {
				unmatched.push(message);
			}
		}
		setFieldErrors(nextErrors);
		setValidation([...new Set(unmatched)].join(" · "));
		return null;
	};
	const persistUploadedImage = async (imageId: string) => {
		if (record === null) return;
		// Image uploads from an existing entry persist only the stored record with
		// the new image id; unrelated pending edits stay in the form until Save.
		const nextValues = { ...editor.valuesFromRecord(record), imageId } as Input;
		const parsed = validate(nextValues);
		if (!parsed) throw new Error("The record cannot be saved");
		await onPersist(parsed);
		setValues((previous) => ({ ...previous, imageId }));
		setEdited(true);
	};
	const busy = pending || uploadPending;
	const failure =
		validation ||
		(conflict ? m.studio_content_conflict() : error ? m.error_generic() : null);
	const message =
		failure ||
		(uploadPending
			? m.studio_image_upload_in_progress()
			: saved && !edited
				? m.studio_content_saved()
				: null);
	const tone = failure ? "error" : uploadPending ? "info" : "success";

	function requestClose() {
		if (edited) {
			setConfirmClose(true);
			return;
		}
		onClose();
	}

	return (
		<ContentFormImageUploadContext.Provider value={{ persistUploadedImage }}>
			<Form
				noValidate
				errors={fieldErrors}
				onSubmit={(event) => {
					event.preventDefault();
					if (busy) return;
					const parsed = validate(values);
					if (!parsed) return;
					void Promise.resolve(onSave(parsed)).catch(() => {});
				}}
			>
				<FormFields disabled={busy}>
					{editor.renderFields({
						values,
						onChange,
						onPendingChange: setUploadPending,
					})}
				</FormFields>
				<FormActions>
					<div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
						<Button
							type="submit"
							variant="primary"
							disabled={busy}
							className="w-full"
						>
							{record === null
								? pending
									? m.studio_creating()
									: m.create()
								: pending
									? m.saving()
									: m.save()}
						</Button>
						<Button
							type="button"
							disabled={busy}
							onClick={requestClose}
							className="w-full"
						>
							{m.cancel()}
						</Button>
					</div>
					{sideActions ? (
						<div className="grid gap-2 border-t border-line pt-4">
							<Meta>{m.studio_actions()}</Meta>
							{sideActions}
						</div>
					) : null}
					{dangerActions ? (
						<div className="grid gap-2 border-t border-danger pt-4">
							{dangerActions}
						</div>
					) : null}
					{/* Reserved for the longest feedback state (conflict + reload button):
					    the actions above never move when a message appears. */}
					<div className="min-h-[8.5rem]">
						<Alert tone={tone}>
							{message}
							{conflict ? (
								<Button
									type="button"
									size="sm"
									disabled={busy}
									onClick={onReload}
								>
									{m.studio_content_reload()}
								</Button>
							) : null}
						</Alert>
					</div>
				</FormActions>
			</Form>
			<DiscardChangesDialog
				open={confirmClose}
				onCancel={() => setConfirmClose(false)}
				onDiscard={() => {
					setConfirmClose(false);
					flushSync(() => setEdited(false));
					onClose();
				}}
			/>
			<DiscardChangesDialog
				open={navigationBlocker.status === "blocked"}
				onCancel={() => {
					if (navigationBlocker.status === "blocked") navigationBlocker.reset();
				}}
				onDiscard={() => {
					if (navigationBlocker.status === "blocked")
						navigationBlocker.proceed();
				}}
			/>
		</ContentFormImageUploadContext.Provider>
	);
}
