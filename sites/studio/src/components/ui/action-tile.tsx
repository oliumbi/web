import type { ReactNode } from "react";

/*
 * Large secondary action tile: dashed boundary, icon plus title and one
 * supporting line. Shared by the upload peer of the library picker and the
 * file picker's tile variant so both stay the same height and rhythm.
 */
export const tileClass = [
	"grid min-h-20 w-full content-center gap-0.5 rounded-md px-4 py-3 text-left",
	"border border-dashed border-line-control bg-transparent transition-colors",
	"enabled:hover:border-fg-muted enabled:hover:bg-surface",
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
	"disabled:cursor-not-allowed disabled:opacity-40",
].join(" ");

export function ActionTile({
	icon,
	label,
	hint,
	disabled,
	onClick,
}: {
	icon?: ReactNode;
	label: string;
	hint?: string;
	disabled?: boolean;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			disabled={disabled}
			onClick={onClick}
			className={tileClass}
		>
			<span className="flex items-center gap-2 text-sm font-medium text-fg">
				{icon}
				{label}
			</span>
			{hint ? (
				<span className="text-xs leading-5 text-fg-muted">{hint}</span>
			) : null}
		</button>
	);
}
