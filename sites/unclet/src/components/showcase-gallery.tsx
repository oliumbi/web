import type { ContentImage } from "../model/content";
import { AssetImage } from "./asset-image";

export function ShowcaseGallery({
	cover,
	images,
	title,
}: {
	cover: ContentImage | null;
	images: ContentImage[];
	title: string;
}) {
	return (
		<div className="grid gap-4">
			<AssetImage
				src={cover?.src}
				alt={cover?.alt ?? title}
				loading="eager"
				sizes="(min-width: 1024px) 64vw, 100vw"
				className="aspect-[4/5] min-h-[30rem] max-sm:min-h-[24rem] w-full object-cover"
			/>
			{images.length > 0 && (
				<div className="grid gap-4 sm:grid-cols-2">
					{images.map((image) => (
						<AssetImage
							key={image.id}
							src={image.src}
							alt={image.alt}
							sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
							className="aspect-[4/3] w-full object-cover"
						/>
					))}
				</div>
			)}
		</div>
	);
}
