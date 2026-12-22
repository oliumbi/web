import { m } from "@oliumbi/i18n/messages";

/*
 * Route ids are technical; the overview pairs a readable page name with the
 * route path so an editor recognizes the page without reading code.
 */
const routeLabels: Record<string, () => string> = {
	"/": m.studio_route_home,
	"/about": m.studio_route_about,
	"/contact": m.contact,
	"/crops": m.studio_route_crops,
	"/legal": m.imprint,
	"/privacy": m.privacy,
	"/terms": m.terms,
	"/latest/": m.studio_section_article,
	"/latest/$slug": m.studio_route_article,
	"/products/": m.studio_section_product,
	"/products/$productId": m.studio_route_product,
	"/showcases/": m.studio_section_showcase,
	"/showcases/$slug": m.studio_route_showcase,
	"/review": m.studio_section_review,
	"/inquiry": m.studio_route_inquiry,
	"/services": m.studio_route_services,
	"/events": m.studio_section_event,
	"/stories/": m.studio_section_story,
	"/stories/$slug": m.studio_route_story,
	"/join": m.studio_route_join,
	"/donations": m.studio_route_donations,
};

export interface RouteDisplay {
	label: string;
	path: string | null;
}

export function routeDisplay(route: string): RouteDisplay {
	if (route === "other") {
		return { label: m.studio_traffic_other(), path: null };
	}
	const label = routeLabels[route];
	if (label) return { label: label(), path: route };
	return { label: route, path: null };
}
