import { errorCode, limits, type Page } from "@oliumbi/contracts";
import {
	type InfiniteData,
	useInfiniteQuery,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import type {
	CollectionEditing,
	CollectionNavigation,
	CollectionSource,
} from "../model/collection";

// Platform stale-write conflicts are AppError("conflict"). TanStack's
// server-function boundary serializes errors through Seroval, which copies the
// code property but not the AppError prototype; isAppError is structural and
// the stable conflict messages remain a defensive fallback.
const UPDATE_CONFLICT_MESSAGES = new Set([
	"Record changed since it was loaded",
	"Campaign was modified",
]);

function isUpdateConflict(error: unknown): boolean {
	if (errorCode(error) === "conflict") return true;
	if (typeof error !== "object" || error === null) return false;
	if ((error as { code?: unknown }).code === "conflict") return true;
	return error instanceof Error && UPDATE_CONFLICT_MESSAGES.has(error.message);
}

export function useCollection<Row, Input>(
	{
		collection,
		scope,
		rowKey,
		loadPage,
		loadRecord,
		create,
		update,
		remove,
	}: CollectionSource<Row> & CollectionEditing<Row, Input>,
	navigation: CollectionNavigation<Row>,
	search: string,
) {
	const cache = useQueryClient();
	const [deleting, setDeleting] = useState<Row | null>(null);
	const [editorVersion, setEditorVersion] = useState(0);
	const { selection } = navigation;
	const recordId = selection.mode === "detail" ? selection.id : undefined;
	const selectedRecord =
		selection.mode === "detail" ? selection.record : undefined;
	const collectionKey = ["content", collection];
	const list = useInfiniteQuery({
		queryKey: [...collectionKey, "list", scope, search],
		enabled: selection.mode === "list",
		initialPageParam: 0,
		queryFn: ({ pageParam }) =>
			loadPage({ page: pageParam, size: limits.page, search }),
		getNextPageParam: (page) => page.nextPage,
	});
	const detail = useQuery({
		queryKey: [...collectionKey, "detail", recordId],
		queryFn: () => {
			if (!loadRecord || !recordId) throw new Error("A record is required");
			return loadRecord(recordId);
		},
		enabled: Boolean(recordId && loadRecord && !selectedRecord),
	});
	const record = recordId ? (selectedRecord ?? detail.data ?? null) : null;
	const missingDetail =
		detail.isError && errorCode(detail.error) === "not-found";
	const creating = Boolean(create) && selection.mode === "create";
	const save = useMutation({
		mutationFn: ({ record, values }: { record: Row | null; values: Input }) => {
			if (record && update) return update(record, values);
			if (!record && create) return create(values);
			throw new Error("This record cannot be saved");
		},
		onSuccess: async (saved) => {
			cache.setQueryData([...collectionKey, "detail", rowKey(saved)], saved);
			await cache.invalidateQueries({ queryKey: collectionKey });
		},
	});
	const deletion = useMutation({
		mutationFn: async (record: Row) => {
			if (!remove) throw new Error("This record cannot be deleted");
			try {
				return await remove(record);
			} catch (error) {
				// Legacy Studio deletes were idempotent: a stale tab deleting a
				// row that is already gone still closes the detail view cleanly.
				if (errorCode(error) === "not-found") return;
				throw error;
			}
		},
		onSuccess: async (_, removed) => {
			cache.removeQueries({
				queryKey: [...collectionKey, "detail", rowKey(removed)],
			});
			await cache.invalidateQueries({ queryKey: collectionKey });
		},
	});
	return {
		list,
		record,
		creating,
		save,
		saveRecord: async (values: Input) => {
			const saved = await save.mutateAsync({ record, values });
			setEditorVersion((version) => version + 1);
			navigation.showRecord(saved);
		},
		persistRecord: async (values: Input) => {
			// Immediate image persistence updates the stored record in place so
			// pending edits in the form are neither saved nor discarded.
			if (!record || !update) throw new Error("This record cannot be saved");
			const saved = await update(record, values);
			cache.setQueryData([...collectionKey, "detail", rowKey(saved)], saved);
			navigation.showRecord(saved);
			await cache.invalidateQueries({ queryKey: collectionKey });
		},
		conflict: save.isError && isUpdateConflict(save.error),
		reload: async () => {
			// Reload the record behind the editor and remount it, so the fields
			// show the row that was actually saved instead of the stale copy.
			save.reset();
			if (recordId && loadRecord) {
				await cache.fetchQuery({
					queryKey: [...collectionKey, "detail", recordId],
					queryFn: () => loadRecord(recordId),
				});
			} else if (recordId) {
				// Without loadRecord the row snapshot lives in the selection;
				// refresh it from the re-fetched list instead.
				await cache.invalidateQueries({ queryKey: collectionKey });
				const fresh = cache
					.getQueryData<InfiniteData<Page<Row>>>([
						...collectionKey,
						"list",
						scope,
						search,
					])
					?.pages.flatMap((page) => page.items)
					.find((row) => rowKey(row) === recordId);
				if (fresh) navigation.showRecord(fresh);
			}
			setEditorVersion((version) => version + 1);
		},
		retryRecord: () => {
			if (recordId && loadRecord && !selectedRecord) void detail.refetch();
		},
		deletion,
		deleting,
		confirmDelete: () => {
			if (!deleting) return;
			deletion.mutate(deleting, {
				onSuccess: () => {
					setDeleting(null);
					navigation.showList();
				},
			});
		},
		editorVersion,
		inWorkspace: creating || Boolean(recordId),
		loadingRecord: Boolean(recordId && !selectedRecord && detail.isPending),
		recordError: Boolean(
			recordId && !selectedRecord && detail.isError && !missingDetail,
		),
		recordMissing: Boolean(
			recordId &&
				!selectedRecord &&
				((detail.isSuccess && !detail.data) || missingDetail),
		),
		close: navigation.showList,
		open: navigation.showRecord,
		startCreate: navigation.showCreate,
		requestDelete: (record: Row) => {
			deletion.reset();
			setDeleting(record);
		},
		cancelDelete: () => setDeleting(null),
	};
}
