import { m } from "@oliumbi/i18n/messages";
import { getLocale } from "@oliumbi/i18n/runtime";
import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { NotFound } from "../components/not-found";
import { TooltipProvider } from "../components/ui/tooltip";
import "../styles.css";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: m.studio_site_title() },
			{ name: "robots", content: "noindex, nofollow" },
			{ name: "theme-color", content: "#0c0b0a" },
		],
		links: [{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
	}),
	component: Outlet,
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang={getLocale()} data-theme="dark" className="min-h-full">
			<head>
				<HeadContent />
			</head>
			<body className="h-dvh min-h-full">
				<TooltipProvider>
					{children}
					<Scripts />
				</TooltipProvider>
			</body>
		</html>
	);
}
