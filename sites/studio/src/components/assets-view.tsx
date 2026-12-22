import type { AssetDocument, AssetImage } from "@oliumbi/assets";
import type { SiteId } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import {
	useInfiniteQuery,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Upload } from "lucide-react";
import { useEffect, useState } from "react";
import {
	deleteAsset,
	listAssets,
	setAssetVisibility,
} from "../server/assets.functions";
import { AssetDeleteDialog } from "./assets/asset-delete-dialog";
import { DocumentAssetCard } from "./assets/document-asset-card";
import { DocumentSlotsPanel } from "./assets/document-slots-panel";
import { DocumentUploadDialog } from "./assets/document-upload-dialog";
import { ImageAssetCard } from "./assets/image-asset-card";
import { ImageUploadDialog } from "./assets/image-upload-dialog";
import { Alert } from "./ui/alert";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";
import { LoadingState } from "./ui/loading";
import { PageHeader, PageStack } from "./ui/page-header";
import { TextField } from "./ui/text-field";

export function AssetsView({
	site,
	kind,
}: {
	site: SiteId;
	kind: "images" | "documents";
}) {
	const cache = useQueryClient();
	const list = useServerFn(listAssets);
	const visibility = useServerFn(setAssetVisibility);
	const remove = useServerFn(deleteAsset);
	const [deleting, setDeleting] = useState<string | null>(null);
	const [uploadOpen, setUploadOpen] = useState(false);
	const [search, setSearch] = useState("");
	const [term, setTerm] = useState("");
	useEffect(() => {
		const timer = setTimeout(() => setTerm(search.trim()), 200);
		return () => clearTimeout(timer);
	}, [search]);
	useEffect(() => {
		setSearch("");
		setTerm("");
	}, [site, kind]);
	const key = ["assets", site, kind, kind === "images" ? term : ""];
	const refresh = async () => {
		await cache.invalidateQueries({ queryKey: ["assets", site, kind] });
		if (site === "jublawoma" && kind === "documents")
			await cache.invalidateQueries({ queryKey: ["document-slots"] });
	};
	const query = useInfiniteQuery({
		queryKey: key,
		initialPageParam: 0,
		queryFn: ({ pageParam }) =>
			list({
				data: {
					site,
					kind,
					page: pageParam,
					size: 30,
					search: kind === "images" ? term : "",
				},
			}),
		getNextPageParam: (page) => page.nextPage,
	});
	const toggle = useMutation({ mutationFn: visibility, onSuccess: refresh });
	const deletion = useMutation({
		mutationFn: (id: string) => remove({ data: { site, kind, id } }),
		onSuccess: async () => {
			await refresh();
			setDeleting(null);
		},
	});
	const assets = (query.data?.pages ?? []).flatMap(
		(page) => page.items as unknown as Array<AssetImage | AssetDocument>,
	);
	const title =
		kind === "images"
			? m.studio_section_images()
			: m.studio_section_documents();
	const failedWithoutData = query.isError && assets.length === 0;

	return (
		<PageStack>
			<PageHeader
				kicker={m.studio_nav_media()}
				title={title}
				description={
					kind === "images"
						? m.studio_images_description()
						: m.studio_documents_description()
				}
				actions={
					<Button variant="primary" onClick={() => setUploadOpen(true)}>
						<Upload size={16} aria-hidden="true" />
						{kind === "images"
							? m.studio_image_upload_dialog_title()
							: m.studio_document_upload_dialog_title()}
					</Button>
				}
			/>
			{kind === "documents" && site === "jublawoma" ? (
				<DocumentSlotsPanel />
			) : null}
			{kind === "images" ? (
				<div className="max-w-md">
					<TextField
						name="asset-search"
						label={m.studio_image_search_label()}
						placeholder={m.studio_image_search_placeholder()}
						value={search}
						reserveMessage={false}
						onChange={(event) => setSearch(event.target.value)}
					/>
				</div>
			) : null}
			{failedWithoutData ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : null}
			{query.isPending ? <LoadingState rows={3} /> : null}
			{!query.isPending && !failedWithoutData && assets.length === 0 ? (
				term ? (
					<EmptyState title={m.studio_images_search_empty()} />
				) : (
					<EmptyState
						title={
							kind === "images"
								? m.studio_image_empty()
								: m.studio_documents_empty()
						}
						description={m.studio_assets_upload_privacy_description()}
					/>
				)
			) : null}
			{!query.isPending && assets.length > 0 && kind === "images" ? (
				<div className="grid items-stretch gap-x-6 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
					{assets.map((asset) => {
						const image = asset as AssetImage;
						return (
							<ImageAssetCard
								key={image.id}
								asset={image}
								site={site}
								visibilityPending={
									toggle.isPending && toggle.variables?.data.id === image.id
								}
								onToggleVisibility={() =>
									toggle.mutate({
										data: {
											site,
											kind,
											id: image.id,
											visible: !image.visible,
										},
									})
								}
								onDelete={() => {
									deletion.reset();
									setDeleting(image.id);
								}}
							/>
						);
					})}
				</div>
			) : null}
			{!query.isPending && assets.length > 0 && kind === "documents" ? (
				<div className="grid divide-y divide-line border-y border-line">
					{assets.map((asset) => {
						const document = asset as AssetDocument;
						return (
							<DocumentAssetCard
								key={document.id}
								asset={document}
								site={site}
								visibilityPending={
									toggle.isPending && toggle.variables?.data.id === document.id
								}
								onToggleVisibility={() =>
									toggle.mutate({
										data: {
											site,
											kind,
											id: document.id,
											visible: !document.visible,
										},
									})
								}
								onDelete={() => {
									deletion.reset();
									setDeleting(document.id);
								}}
							/>
						);
					})}
				</div>
			) : null}
			{query.isError && assets.length > 0 ? (
				<Alert>
					<span>{m.error_generic()}</span>
					<Button size="sm" onClick={() => void query.refetch()}>
						{m.retry()}
					</Button>
				</Alert>
			) : null}
			{toggle.isError ? (
				<Alert>
					<span>{m.error_generic()}</span>
				</Alert>
			) : null}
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
			{kind === "images" ? (
				<ImageUploadDialog
					open={uploadOpen}
					onOpenChange={setUploadOpen}
					site={site}
					defaultVisible={false}
					allowVisibility
					onUploaded={async () => {
						await refresh();
					}}
				/>
			) : (
				<DocumentUploadDialog
					open={uploadOpen}
					onOpenChange={setUploadOpen}
					site={site}
					onUploaded={refresh}
				/>
			)}
			{deleting && (
				<AssetDeleteDialog
					site={site}
					kind={kind}
					id={deleting}
					pending={deletion.isPending}
					error={deletion.isError}
					onConfirm={() => deletion.mutate(deleting)}
					onClose={() => setDeleting(null)}
				/>
			)}
		</PageStack>
	);
}
