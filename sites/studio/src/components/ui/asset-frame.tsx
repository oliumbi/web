import { ImageIcon } from "lucide-react";

/* Thumbnail frame for one library image; square 4px edges on the hairline,
 * with a quiet placeholder when the asset has no file yet. */
export function AssetFrame({
	src,
	missing = false,
}: {
	src: string;
	missing?: boolean;
}) {
	return (
		<div className="relative grid aspect-4/3 place-items-center overflow-hidden rounded-sm border border-line bg-bg">
			{missing ? (
				<ImageIcon size={22} className="text-fg-muted" aria-hidden="true" />
			) : (
				<img
					src={src}
					alt=""
					loading="lazy"
					className="h-full w-full object-cover"
				/>
			)}
		</div>
	);
}
