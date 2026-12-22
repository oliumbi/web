import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { sitemapXml } from "@oliumbi/seo/sitemap";
import { createFileRoute } from "@tanstack/react-router";
import { sitemapPaths, siteOrigin } from "../model/seo";

function absolute(path: string) {
	return new URL(path, siteOrigin).href;
}

export const Route = createFileRoute("/sitemap.xml")({
	server: {
		handlers: {
			GET: async () => {
				const urls = sitemapPaths.map(absolute);
				try {
					const client = platformPublic();
					for (let page = 0; ; ) {
						const result = await dataOf(
							client.GET("/api/v1/public/unclet/showcases", {
								params: { query: { page } },
							}),
						);
						for (const showcase of result.items ?? []) {
							if (showcase.slug)
								urls.push(absolute(`/referenzen/${showcase.slug}`));
						}
						if (result.nextPage === null || result.nextPage === undefined)
							break;
						page = result.nextPage;
					}
				} catch (error) {
					console.error("sitemap content read failed", error);
				}
				return new Response(sitemapXml(urls), {
					headers: {
						"content-type": "application/xml; charset=utf-8",
						"cache-control": "public, max-age=3600",
					},
				});
			},
		},
	},
});
