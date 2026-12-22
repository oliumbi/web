import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	component: HomePage,
});

const destinations = [
	{
		title: "Jublawoma",
		description:
			"Jungwacht Blauring WOMA: club life, events, stories and the annual calendar.",
		domain: "jublawoma.ch",
		href: "https://jublawoma.ch",
	},
	{
		title: "Uncle T",
		description: "Private chef, catering and events in and around Aargau.",
		domain: "uncle-t.ch",
		href: "https://uncle-t.ch",
	},
	{
		title: "Zelglihof Mägenwil",
		description:
			"Farm shop, seasonal crops, harvest news and product reservations.",
		domain: "zelglihof-maegenwil.ch",
		href: "https://zelglihof-maegenwil.ch",
	},
	{
		title: "Studio",
		description:
			"Shared administration for content, media, submissions and accounts.",
		domain: "studio.oliumbi.ch",
		href: "https://studio.oliumbi.ch",
	},
	{
		title: "design.oliumbi",
		description:
			"The design language, tokens, marks and rules behind every site.",
		domain: "github.com/OliUmbi/design",
		href: "https://github.com/OliUmbi/design",
	},
	{
		title: "GitHub",
		description: "Code, commits and everything between.",
		domain: "github.com/OliUmbi",
		href: "https://github.com/OliUmbi",
	},
];

const facts = [
	{ label: "Type", value: "Geist, Geist Mono and Newsreader" },
	{ label: "Color", value: "Ink, paper and one Signal" },
	{ label: "Grid", value: "Twelve columns, a quiet 4px rhythm" },
];

function ArrowUpRight() {
	return (
		<svg
			className="index-arrow"
			viewBox="0 0 24 24"
			width="20"
			height="20"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M7 7h10v10" />
			<path d="M7 17 17 7" />
		</svg>
	);
}

function HomePage() {
	return (
		<div className="frame">
			<section className="hero atmosphere" aria-labelledby="hero-title">
				<div className="atmosphere-grid" aria-hidden="true" />
				<div className="hero-inner">
					<div className="hero-chips">
						<span className="ink-chip">oliumbi.ch</span>
					</div>
					<h1 id="hero-title" className="hero-title">
						oliumbi
					</h1>
				</div>
			</section>

			<section className="section" aria-labelledby="root-title">
				<header className="section-head">
					<p className="section-kicker">
						<span className="signal-mark" aria-hidden="true" />
						<span className="label">01 / Root</span>
					</p>
				</header>
				<div className="intro-grid">
					<h2 id="root-title" className="intro-statement">
						Personal site and experiments, built on a quiet grid and{" "}
						<em>one Signal</em>.
					</h2>
					<div className="intro-copy">
						<p>
							oliumbi is the root of a small family of sites — Jublawoma, Uncle
							T, Zelglihof Mägenwil and Studio — and of the design language they
							share.
						</p>
						<p>
							The rest is still being written. Everything here starts from three
							roots: ink, paper and one Signal.
						</p>
					</div>
				</div>
				<div className="facts">
					{facts.map((fact) => (
						<div key={fact.label} className="fact">
							<p className="label">{fact.label}</p>
							<p className="fact-value">{fact.value}</p>
						</div>
					))}
				</div>
			</section>

			<section className="section" aria-labelledby="index-title">
				<header className="section-head">
					<p className="section-kicker">
						<span className="signal-mark" aria-hidden="true" />
						<span className="label">02 / Index</span>
					</p>
					<h2 id="index-title" className="label">
						Elsewhere
					</h2>
				</header>
				<nav className="index" aria-labelledby="index-title">
					{destinations.map((item, index) => (
						<a
							key={item.href}
							className="index-row"
							href={item.href}
							target="_blank"
							rel="noopener noreferrer"
						>
							<span className="index-num">
								{String(index + 1).padStart(2, "0")}
							</span>
							<span className="index-body">
								<span className="index-title">{item.title}</span>
								<span className="index-description">{item.description}</span>
								<span className="index-meta">
									{item.domain}
									<span className="visually-hidden"> (opens in a new tab)</span>
								</span>
							</span>
							<ArrowUpRight />
						</a>
					))}
				</nav>
			</section>
		</div>
	);
}
