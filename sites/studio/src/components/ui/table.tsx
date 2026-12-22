import { metaClass } from "./text";
import "./table.css";

/*
 * Shared table geometry. Every data table in Studio uses the same frame, head
 * row, cell rhythm and column inset: content aligns with the page edge and
 * columns are separated by a 16px right gutter, never cell padding. The scroll
 * wrapper carries a 16px gutter bleed so a hovered row's surface can extend
 * past the table edge while its rules and text stay on the page grid.
 */

export const tableFrameClass = "border-y border-line";

export const tableScrollClass = "-mx-4 overflow-x-auto px-4";

export const tableClass = "w-full border-collapse text-left text-sm";

export const tableHeadRowClass = "border-b border-line-strong";

export const tableHeadCellClass = `h-11 pr-4 text-left align-middle last:pr-0 ${metaClass} text-fg-muted`;

export const tableRowClass = "studio-table-row cursor-pointer";

export const tableCellClass =
	"border-t border-line py-3 pr-4 align-middle text-sm text-fg-muted last:pr-0";

export const tableNumberClass =
	"text-right font-mono tabular-nums text-fg-muted";
