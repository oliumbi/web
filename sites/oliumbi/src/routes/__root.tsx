import { usePageView } from "@oliumbi/analytics";
import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { OliumbiMark } from "../components/mark";
import { NotFound } from "../components/not-found";
import { ThemeToggle } from "../components/theme-toggle";
import "../styles.css";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "oliumbi" },
			{
				name: "description",
				content: "oliumbi — personal site and experiments.",
			},
			{ name: "theme-color", content: "#0c0b0a" },
			{ property: "og:title", content: "oliumbi" },
			{
				property: "og:description",
				content: "oliumbi — personal site and experiments.",
			},
			{ property: "og:type", content: "website" },
			{ property: "og:url", content: "https://oliumbi.ch/" },
		],
		links: [
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
			{ rel: "canonical", href: "https://oliumbi.ch/" },
		],
	}),
	component: RootComponent,
	shellComponent: RootDocument,
	notFoundComponent: NotFound,
});

function RootComponent() {
	usePageView();
	return <Outlet />;
}

/* Runs before first paint so a stored light choice never flashes dark. */
const themeScript = `try{var t=localStorage.getItem("oliumbi-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
	return (
		<html lang="en" data-theme="dark" className="h-full">
			<head>
				<HeadContent />
				<link
					rel="preload"
					href="/fonts/sans-geist.woff2?v=2026-12"
					as="font"
					type="font/woff2"
					crossOrigin="anonymous"
				/>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body className="min-h-full">
				<a className="skip-link" href="#main">
					Skip to content
				</a>
				<header className="topbar">
					<div className="frame topbar-inner">
						<a className="brand" href="/" aria-label="oliumbi — home">
							<OliumbiMark size={26} />
							<span className="wordmark-root brand-word">oliumbi</span>
						</a>
						<ThemeToggle />
					</div>
				</header>
				<main id="main" tabIndex={-1}>
					{children}
				</main>
				<footer className="footer">
					<div className="frame footer-inner">
						<div className="footer-brand">
							<OliumbiMark size={32} />
							<span className="wordmark-root footer-word">oliumbi</span>
							<span className="footer-serif">
								Personal site and experiments.
							</span>
						</div>
						<div className="footer-meta">
							<p className="footer-disclosure">
								Page views are counted anonymously on this server, without
								cookies, identifiers or third-party analytics.
							</p>
							<p className="label">oliumbi.ch</p>
						</div>
					</div>
				</footer>
				<Scripts />
			</body>
		</html>
	);
}
