import { Form } from "@base-ui/react/form";
import type { AssetImage } from "@oliumbi/assets";
import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImageIcon } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { uploadAsset } from "../../server/assets.functions";
import { Button } from "../ui/button";
import { DialogPanel, DialogRoot } from "../ui/dialog";
import { InlineFeedback } from "../ui/inline-feedback";
import { SwitchField } from "../ui/switch";
import { TextField } from "../ui/text-field";
import { UploadField } from "../ui/upload-field";

/*
 * One-step image upload: drop or choose a file in the fixed preview frame,
 * write the canonical alt text beside it and choose visibility. The alt text
 * travels in the same request, so an uploaded image never lands in the library
 * without the chance to describe it. The frame keeps its aspect before and
 * after selection, so the dialog never jumps.
 */
export function ImageUploadDialog({
	open,
	onOpenChange,
	site,
	defaultVisible,
	allowVisibility = false,
	collectAlt = true,
	onUploaded,
	onPendingChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	site: SiteId;
	defaultVisible: boolean;
	allowVisibility?: boolean;
	collectAlt?: boolean;
	onUploaded: (image: AssetImage) => void | Promise<void>;
	onPendingChange?: (pending: boolean) => void;
}) {
	const formId = useId();
	const upload = useServerFn(uploadAsset);
	const [file, setFile] = useState<File | null>(null);
	const [preview, setPreview] = useState<string | null>(null);
	const [alt, setAlt] = useState("");
	const [visible, setVisible] = useState(defaultVisible);
	const mutation = useMutation({
		mutationFn: async (input: {
			file: File;
			alt: string;
			visible: boolean;
		}) => {
			onPendingChange?.(true);
			const data = new FormData();
			data.set("site", site);
			data.set("kind", "images");
			data.set("visible", String(input.visible));
			data.set("alt", input.alt);
			data.set("file", input.file);
			return upload({ data });
		},
		onSuccess: async (result) => {
			if ("image" in result) await onUploaded(result.image);
			onOpenChange(false);
		},
		onSettled: () => onPendingChange?.(false),
	});

	useEffect(() => {
		if (!file) {
			setPreview(null);
			return;
		}
		const url = URL.createObjectURL(file);
		setPreview(url);
		return () => URL.revokeObjectURL(url);
	}, [file]);

	const resetMutation = mutation.reset;
	useEffect(() => {
		if (!open) {
			setFile(null);
			setAlt("");
			setVisible(defaultVisible);
			resetMutation();
		}
	}, [open, defaultVisible, resetMutation]);

	const hasFields = collectAlt || allowVisibility;
	const feedback = (
		<InlineFeedback tone="danger" reserve="tall">
			{mutation.isError ? m.studio_image_upload_error() : null}
		</InlineFeedback>
	);

	return (
		<DialogRoot
			open={open}
			onOpenChange={(next) => {
				if (mutation.isPending) return;
				onOpenChange(next);
			}}
		>
			<DialogPanel
				size="lg"
				title={m.studio_image_upload_dialog_title()}
				description={m.studio_image_upload_dialog_description()}
				footer={
					<>
						<Button
							type="button"
							disabled={mutation.isPending}
							onClick={() => onOpenChange(false)}
						>
							{m.cancel()}
						</Button>
						<Button
							type="submit"
							form={formId}
							variant="primary"
							disabled={!file || mutation.isPending}
						>
							{mutation.isPending
								? m.studio_image_uploading()
								: m.studio_image_upload_confirm()}
						</Button>
					</>
				}
			>
				<Form
					id={formId}
					noValidate
					className="grid gap-5"
					onSubmit={(event) => {
						event.preventDefault();
						if (!file || mutation.isPending) return;
						mutation.mutate({ file, alt, visible });
					}}
				>
					<div
						className={[
							"grid gap-6",
							hasFields
								? "md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start"
								: "",
						].join(" ")}
					>
						<UploadField
							frame="image"
							accept="image/jpeg,image/png"
							file={file}
							preview={preview}
							prompt={m.studio_image_upload_prompt()}
							hint={m.studio_image_file_hint()}
							icon={<ImageIcon size={24} aria-hidden="true" />}
							disabled={mutation.isPending}
							onSelect={(next) => {
								setFile(next);
								mutation.reset();
							}}
						/>
						{hasFields ? (
							<div className="grid gap-5">
								{collectAlt ? (
									<TextField
										name="alt"
										label={m.studio_image_alt_label()}
										hint={m.studio_image_alt_hint()}
										value={alt}
										maxLength={300}
										disabled={mutation.isPending}
										render={<textarea rows={3} />}
										onChange={(event) => setAlt(event.target.value)}
									/>
								) : null}
								{allowVisibility ? (
									<SwitchField
										name="visible"
										label={m.studio_image_visible_label()}
										description={m.studio_image_visible_description()}
										checked={visible}
										onChange={setVisible}
										disabled={mutation.isPending}
									/>
								) : null}
								{feedback}
							</div>
						) : null}
					</div>
					{hasFields ? null : feedback}
				</Form>
			</DialogPanel>
		</DialogRoot>
	);
}
