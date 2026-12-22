import type { Page, PageInput } from "@oliumbi/contracts";
import { fromPaged, type Paged } from "../platform.server";

// Spring Data paged-model endpoints take page/size as strings, while the
// campaign/subscriber endpoints take integers. Both keep the web's PageInput
// contract at the server-function boundary.
export function pagedStringQuery(input: PageInput) {
	return {
		page: String(input.page),
		size: String(input.size),
		search: input.search,
	};
}

export function pagedNumberQuery(input: PageInput) {
	return { page: input.page, size: input.size, search: input.search };
}

export function mapPage<Dto, Row>(
	page: Paged<Dto>,
	map: (dto: Dto) => Row,
): Page<Row> {
	return fromPaged({
		content: page.content.map(map),
		page: page.page,
	});
}

// The platform DTOs use optional fields for clearable values; the web models
// express the cleared state as null.
export function optional<T>(value: T | null | undefined): T | undefined {
	return value ?? undefined;
}

export function nullable<T>(value: T | null | undefined): T | null {
	return value ?? null;
}
