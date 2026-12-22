import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Body, Kicker, Title } from "./text";

/*
 * A titled group of fields, built on the base layer: a strong top rule, a
 * hairline under the header and space carry the group — no surrounding card.
 * Header text sits flush with the panel edge (the icon is a quiet trailing
 * mark) so panel titles, descriptions, body fields and the page header share
 * one left grid line. `subgrid` lets paired panels in a two-column row share
 * their header and body rows, so fields start on the same line even when one
 * description wraps taller.
 */
export function Panel({
	kicker,
	title,
	description,
	icon: Icon,
	aside,
	headingAs = "h2",
	className,
	subgrid = false,
	children,
}: {
	kicker?: ReactNode;
	title: string;
	description?: ReactNode;
	icon?: LucideIcon;
	aside?: ReactNode;
	headingAs?: "h2" | "h3";
	className?: string;
	subgrid?: boolean;
	children: ReactNode;
}) {
	return (
		<section
			className={[
				"grid min-w-0 border-t-2 border-line-strong pt-5",
				subgrid ? "md:row-span-2 md:grid-rows-subgrid" : "",
				className ?? "",
			].join(" ")}
		>
			<header className="flex items-start justify-between gap-4 border-b border-line pb-4">
				<div className="grid min-w-0 flex-1 gap-2">
					{kicker ? <Kicker>{kicker}</Kicker> : null}
					<Title as={headingAs} size="sm">
						{title}
					</Title>
					{description ? <Body>{description}</Body> : null}
				</div>
				{Icon ? (
					<Icon
						size={18}
						className="mt-0.5 shrink-0 text-fg-muted"
						aria-hidden="true"
					/>
				) : null}
				{aside ? <div className="shrink-0">{aside}</div> : null}
			</header>
			<div className="pt-5">{children}</div>
		</section>
	);
}
