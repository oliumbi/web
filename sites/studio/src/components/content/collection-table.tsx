import { m } from "@oliumbi/i18n/messages";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { recordLabel } from "../../model/record-label";
import { Button } from "../ui/button";
import {
	tableCellClass,
	tableClass,
	tableFrameClass,
	tableHeadCellClass,
	tableHeadRowClass,
	tableRowClass,
	tableScrollClass,
} from "../ui/table";
import { Meta, Title } from "../ui/text";

export interface ContentColumn<Row> {
	id: string;
	heading: string;
	render: (record: Row) => ReactNode;
}

function cellText(content: ReactNode) {
	return typeof content === "number" ? (
		<span className="font-mono tabular-nums">{content}</span>
	) : (
		content
	);
}

/*
 * Data table on desktop, stacked rows on small screens (the table never
 * scrolls sideways on phones). The first non-image column becomes the row
 * title on small screens; remaining columns are labelled by their headings.
 * Numeric cells right-align in mono with tabular figures. Headers and cells
 * share the page edge with every other block; columns are separated by their
 * right gutter, never by cell padding. Hoverable desktop rows extend their
 * surface 16px into the page gutter while rules and text stay on the grid.
 */
export function CollectionTable<Row>({
	rows,
	columns,
	rowKey,
	onOpen,
}: {
	rows: Row[];
	columns: readonly ContentColumn<Row>[];
	rowKey: (record: Row) => string;
	onOpen: (record: Row) => void;
}) {
	const labelOf = (record: Row) => recordLabel(record) ?? rowKey(record);

	return (
		<>
			<div className="hidden lg:block">
				<div className={tableFrameClass}>
					<div className={tableScrollClass}>
						<table className={tableClass}>
							<thead>
								<tr className={tableHeadRowClass}>
									{columns.map((column) => (
										<th
											key={column.id}
											scope="col"
											className={tableHeadCellClass}
										>
											{column.heading}
										</th>
									))}
									<th
										scope="col"
										className={`${tableHeadCellClass} text-right`}
									>
										<span className="sr-only">{m.studio_record_actions()}</span>
									</th>
								</tr>
							</thead>
							<tbody>
								{rows.map((record) => (
									<tr
										key={rowKey(record)}
										className={tableRowClass}
										onClick={() => onOpen(record)}
									>
										{columns.map((column) => {
											const content = column.render(record);
											const numeric = typeof content === "number";
											return (
												<td
													key={column.id}
													className={`${tableCellClass} max-w-sm whitespace-normal ${numeric ? "text-right" : ""}`}
												>
													{cellText(content)}
												</td>
											);
										})}
										<td className={`${tableCellClass} text-right`}>
											<Button
												variant="link"
												size="sm"
												aria-label={`${m.studio_open_record()}: ${labelOf(record)}`}
												onClick={(event) => {
													event.stopPropagation();
													onOpen(record);
												}}
											>
												{m.studio_open_record()}
												<ArrowRight size={16} aria-hidden="true" />
											</Button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</div>
			<div className="grid border-y border-line lg:hidden">
				{rows.map((record) => {
					const cells = columns.map((column) => ({
						column,
						content: column.render(record),
					}));
					const primaryIndex = Math.max(
						0,
						cells.findIndex((cell) => cell.column.id !== "imageId"),
					);
					const primary = cells[primaryIndex];
					const rest = cells.filter((_, index) => index !== primaryIndex);
					return (
						// biome-ignore lint/a11y/useKeyWithClickEvents: The row is a pointer convenience; its "Öffnen" button is the keyboard-focusable control with the same action.
						<article
							key={rowKey(record)}
							className="grid cursor-pointer gap-4 border-b border-line py-4 last:border-b-0"
							onClick={() => onOpen(record)}
						>
							<div className="flex items-start justify-between gap-4">
								<Title as="h3" size="sm">
									{cellText(primary?.content)}
								</Title>
								<Button
									variant="link"
									size="sm"
									aria-label={`${m.studio_open_record()}: ${labelOf(record)}`}
									onClick={(event) => {
										event.stopPropagation();
										onOpen(record);
									}}
								>
									{m.studio_open_record()}
									<ArrowRight size={16} aria-hidden="true" />
								</Button>
							</div>
							{rest.length ? (
								<dl className="grid grid-cols-2 gap-x-4 gap-y-3">
									{rest.map(({ column, content }) => (
										<div key={column.id} className="grid content-start gap-1">
											<dt>
												<Meta>{column.heading}</Meta>
											</dt>
											<dd className="min-w-0 break-words text-sm leading-6 text-fg-muted">
												{cellText(content)}
											</dd>
										</div>
									))}
								</dl>
							) : null}
						</article>
					);
				})}
			</div>
		</>
	);
}
