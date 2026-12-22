import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import { sitemapXml } from "@oliumbi/seo/sitemap";
import { createFileRoute } from "@tanstack/react-router";
import {
	articlePageSchema,
	parsePlatform,
	productPageSchema,
} from "../data/platform";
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
					for (let page = 0; ; ) {
						const result = await dataOf(
							platformPublic().GET("/api/v1/public/zelglihof/latest", {
								params: { query: { page, size: 100 } },
							}),
						);
						const latest = parsePlatform(articlePageSchema, result);
						for (const article of latest.items ?? [])
							urls.push(absolute(`/aktuelles/${article.slug}`));
						if (latest.nextPage === null || latest.nextPage === undefined)
							break;
						page = latest.nextPage;
					}
					for (let page = 0; ; ) {
						const result = await dataOf(
							platformPublic().GET("/api/v1/public/zelglihof/products", {
								params: { query: { page, size: 100 } },
							}),
						);
						const products = parsePlatform(productPageSchema, result);
						for (const product of products.items ?? [])
							urls.push(absolute(`/produkte/${product.id}`));
						if (products.nextPage === null || products.nextPage === undefined)
							break;
						page = products.nextPage;
					}
				} catch (error) {
					// A sitemap with the static routes still beats a 500; the failed
					// content read is visible in the journal.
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
