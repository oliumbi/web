import { m } from "@oliumbi/i18n/messages";
import { X } from "lucide-react";
import { type DragEvent, type ReactNode, useId, useState } from "react";
import { IconButton } from "./button";

function formatFileSize(bytes: number) {
	if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/*
 * One upload surface for both media types. It accepts click, keyboard and
 * drag-and-drop, shows a fixed image preview frame (no layout jump when a file
 * is chosen) or a compact file row, names the selected file with its size and
 * offers a separate remove control. The dashed tile uses the same control
 * boundary as other secondary tiles.
 */
export function UploadField({
	accept,
	file,
	preview,
	prompt,
	hint,
	icon,
	disabled,
	frame = "file",
	onSelect,
}: {
	accept: string;
	file: File | null;
	preview?: string | null;
	prompt: string;
	hint: string;
	icon?: ReactNode;
	disabled?: boolean;
	frame?: "image" | "file";
	onSelect: (file: File | null) => void;
}) {
	const inputId = useId();
	const [dragging, setDragging] = useState(false);
	const active = dragging && !disabled;

	const onDragOver = (event: DragEvent) => {
		event.preventDefault();
		if (disabled) return;
		event.dataTransfer.dropEffect = "copy";
		setDragging(true);
	};
	const onDragLeave = (event: DragEvent) => {
		if (event.currentTarget.contains(event.relatedTarget as Node | null))
			return;
		setDragging(false);
	};
	const onDrop = (event: DragEvent) => {
		event.preventDefault();
		setDragging(false);
		if (disabled) return;
		const next = event.dataTransfer.files?.[0];
		if (next) onSelect(next);
	};

	return (
		<div className="relative">
			<label
				htmlFor={inputId}
				onDragOver={onDragOver}
				onDragLeave={onDragLeave}
				onDrop={onDrop}
				className={[
					"block cursor-pointer overflow-hidden rounded-md border border-dashed transition-colors",
					active
						? "border-accent bg-accent-subtle"
						: "border-line-control bg-bg hover:border-fg-muted hover:bg-surface",
					"focus-within:border-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus",
					disabled ? "cursor-not-allowed opacity-40" : "",
				].join(" ")}
			>
				<input
					id={inputId}
					type="file"
					accept={accept}
					disabled={disabled}
					className="sr-only"
					onChange={(event) => {
						const next = event.target.files?.[0];
						if (next) onSelect(next);
						event.target.value = "";
					}}
				/>
				{frame === "image" ? (
					<>
						<span className="relative grid aspect-4/3 place-items-center overflow-hidden bg-bg">
							{preview ? (
								<img
									src={preview}
									alt=""
									className="h-full w-full object-contain p-2"
								/>
							) : (
								<span className="grid place-items-center content-center gap-2 px-6 text-center">
									{icon ? <span className="text-fg-muted">{icon}</span> : null}
									<span className="text-sm font-medium text-fg">{prompt}</span>
								</span>
							)}
						</span>
						<span className="flex items-center justify-between gap-3 border-t border-line px-3 py-2">
							<span className="min-w-0 truncate text-xs leading-5 text-fg-muted">
								{file ? `${file.name} · ${formatFileSize(file.size)}` : hint}
							</span>
							<span className="shrink-0 text-xs font-medium text-fg">
								{file ? m.studio_file_replace() : m.studio_file_choose()}
							</span>
						</span>
					</>
				) : (
					<span className="flex items-center gap-3 px-4 py-4 pr-14">
						{icon ? (
							<span className="grid size-10 shrink-0 place-items-center rounded-sm border border-line bg-bg-subtle text-fg-muted">
								{icon}
							</span>
						) : null}
						<span className="grid min-w-0 gap-0.5">
							<span className="truncate text-sm font-medium text-fg">
								{file ? file.name : prompt}
							</span>
							<span className="truncate text-xs leading-5 text-fg-muted">
								{file
									? `${formatFileSize(file.size)} · ${m.studio_file_replace()}`
									: hint}
							</span>
						</span>
					</span>
				)}
			</label>
			{file ? (
				<IconButton
					type="button"
					label={m.studio_file_remove()}
					disabled={disabled}
					onClick={() => onSelect(null)}
					className="absolute right-2 top-2 z-10 border border-line-control bg-surface-overlay"
				>
					<X size={16} aria-hidden="true" />
				</IconButton>
			) : null}
		</div>
	);
}
