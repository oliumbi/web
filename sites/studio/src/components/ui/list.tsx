import type { ComponentProps, ElementType, ReactNode } from "react";
import { Meta } from "./text";

/*
 * List chrome shared by the account, message, audit, notification and attempt
 * lists. Rows sit on the base canvas in a hairline-separated stack: a
 * top/bottom frame around square rows, not a card. Row content aligns with the
 * page edge at rest; the hover surface bleeds into the gutter so it carries
 * horizontal padding while lists, tables and page headers keep one vertical
 * grid line.
 *
 * Responsive anatomy: on small screens the leading and trailing cells share
 * a top meta row and the content spans the full width below it, so titles
 * never shift between rows. On desktop the row is a three-column grid:
 * `auto` sizes the leading cell to its content (marker, avatar, badge);
 * `columns` fixes the leading cell to 10rem (action labels, status badges) so
 * every row starts its main content on the same line.
 */

export function ListShell({
	as: Tag = "div",
	children,
}: {
	as?: ElementType;
	children: ReactNode;
}) {
	return (
		<Tag className="grid gap-px border-y border-line bg-line">{children}</Tag>
	);
}

type RowLayout = "auto" | "columns";
type RowAlign = "center" | "start";

function rowClass(layout: RowLayout, align: RowAlign, interactive: boolean) {
	return [
		"grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 bg-bg py-4 text-left",
		// Content stays on the page edge; the row bleeds into the gutter so the
		// hover surface has breathing room on both sides.
		"-mx-3 px-3 md:-mx-4 md:px-4",
		interactive ? "transition-colors enabled:hover:bg-surface" : "",
		layout === "columns"
			? "items-center md:grid-cols-[10rem_minmax(0,1fr)_auto] md:items-baseline md:gap-y-0"
			: `items-center md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-y-0 ${align === "start" ? "md:items-start" : "md:items-center"}`,
	].join(" ");
}

function leadingClass() {
	return "col-start-1 row-start-1 min-w-0 md:col-start-1 md:row-start-1";
}

function trailingClass() {
	return "col-start-2 row-start-1 flex items-center justify-end gap-3 justify-self-end md:col-start-3 md:row-start-1";
}

function contentClass() {
	return "col-span-2 col-start-1 row-start-2 grid min-w-0 gap-1 md:col-span-1 md:col-start-2 md:row-start-1";
}

function RowContent({
	leading,
	trailing,
	children,
}: {
	leading: ReactNode;
	trailing?: ReactNode;
	children: ReactNode;
}) {
	return (
		<>
			<div className={leadingClass()}>{leading}</div>
			<div className={contentClass()}>{children}</div>
			{trailing ? <div className={trailingClass()}>{trailing}</div> : null}
		</>
	);
}

export function ListRow({
	leading,
	trailing,
	layout = "auto",
	align = "center",
	children,
	className,
	...props
}: ComponentProps<"button"> & {
	leading: ReactNode;
	trailing?: ReactNode;
	layout?: RowLayout;
	align?: RowAlign;
	children: ReactNode;
}) {
	return (
		<button
			type="button"
			className={[rowClass(layout, align, true), className ?? ""].join(" ")}
			{...props}
		>
			<RowContent leading={leading} trailing={trailing}>
				{children}
			</RowContent>
		</button>
	);
}

export function StaticListRow({
	leading,
	trailing,
	layout = "auto",
	align = "center",
	className,
	children,
}: {
	leading: ReactNode;
	trailing?: ReactNode;
	layout?: RowLayout;
	align?: RowAlign;
	className?: string;
	children: ReactNode;
}) {
	return (
		<div
			className={[rowClass(layout, align, false), className ?? ""].join(" ")}
		>
			<RowContent leading={leading} trailing={trailing}>
				{children}
			</RowContent>
		</div>
	);
}

/*
 * The trailing column of a row: a right-aligned main line over a smaller detail
 * line, so counts and timestamps line up down the list.
 */
export function ListMeta({
	children,
	detail,
}: {
	children: ReactNode;
	detail?: ReactNode;
}) {
	return (
		<div className="grid justify-items-end gap-0.5 text-right">
			<Meta>{children}</Meta>
			{detail ? (
				<span className="font-mono text-2xs leading-4 text-fg-muted tabular-nums">
					{detail}
				</span>
			) : null}
		</div>
	);
}

export function Avatar({ children }: { children: ReactNode }) {
	return (
		<div className="grid size-10 shrink-0 place-items-center rounded-sm border border-line-control bg-surface text-sm font-semibold text-fg-muted">
			{children}
		</div>
	);
}
