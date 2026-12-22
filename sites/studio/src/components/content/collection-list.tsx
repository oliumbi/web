import { limits, type Page } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import type {
	InfiniteData,
	UseInfiniteQueryResult,
} from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Alert } from "../ui/alert";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/empty-state";
import { LoadingState } from "../ui/loading";
import { TextField } from "../ui/text-field";
import { CollectionTable, type ContentColumn } from "./collection-table";

export function CollectionList<Row>({
	query,
	search,
	onSearchChange,
	searchable = true,
	creatable = false,
	columns,
	rowKey,
	onOpen,
	children,
}: {
	query: UseInfiniteQueryResult<InfiniteData<Page<Row>>>;
	search: string;
	onSearchChange: (search: string) => void;
	searchable?: boolean;
	creatable?: boolean;
	columns: readonly ContentColumn<Row>[];
	rowKey: (record: Row) => string;
	onOpen: (record: Row) => void;
	children?: ReactNode;
}) {
	const rows = query.data?.pages.flatMap((page) => page.items) ?? [];
	return (
		<>
			{children}
			{searchable ? (
				<div className="max-w-md">
					<TextField
						name="search"
						label={m.search()}
						value={search}
						reserveMessage={false}
						onChange={(event) =>
							onSearchChange(event.target.value.slice(0, limits.title))
						}
					/>
				</div>
			) : null}
			{query.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : query.isPending ? (
				<LoadingState rows={5} />
			) : rows.length ? (
				<CollectionTable
					rows={rows}
					columns={columns}
					rowKey={rowKey}
					onOpen={onOpen}
				/>
			) : (
				<EmptyState
					description={creatable ? m.studio_empty_create_hint() : undefined}
				/>
			)}
			{query.hasNextPage ? (
				<Button
					variant="secondary"
					className="w-fit"
					disabled={query.isFetchingNextPage}
					onClick={() => void query.fetchNextPage()}
				>
					{query.isFetchingNextPage ? m.loading() : m.load_more()}
				</Button>
			) : null}
		</>
	);
}
