import { publicImageUrl } from "@oliumbi/assets/urls";
import type { ContentImage } from "../model/content";

export interface PlatformImage {
	id?: string;
	alt?: string;
}

export function imageFromId(id: string, alt: string): ContentImage {
	return { id, src: publicImageUrl(id), alt };
}

/** Maps platform image metadata onto the site's content image shape. */
export function imageFromPlatform(
	image: PlatformImage | null | undefined,
	fallbackAlt: string,
): ContentImage | null {
	if (!image?.id) return null;
	const alt = image.alt?.trim();
	return imageFromId(image.id, alt ? alt : fallbackAlt);
}
