import type { ReactNode } from "react";
import { Body, Kicker, Title } from "./text";

/* Every top-level screen sits in the same vertical rhythm: 24px between the
 * page header and its blocks, and between blocks themselves. */
export function PageStack({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div className={["grid w-full min-w-0 gap-6", className ?? ""].join(" ")}>
			{children}
		</div>
	);
}

export function PageHeader({
	kicker,
	title,
	description,
	actions,
}: {
	kicker?: ReactNode;
	title: ReactNode;
	description?: ReactNode;
	actions?: ReactNode;
}) {
	return (
		<header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
			<div className="grid max-w-measure gap-2">
				{kicker ? <Kicker>{kicker}</Kicker> : null}
				<Title as="h1" size="lg">
					{title}
				</Title>
				{description ? <Body>{description}</Body> : null}
			</div>
			{actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
		</header>
	);
}
