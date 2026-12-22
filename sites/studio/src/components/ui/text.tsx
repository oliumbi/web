import type { ElementType, ReactNode } from "react";

const titles = {
	sm: "text-base font-semibold tracking-title",
	md: "text-xl font-semibold tracking-heading",
	lg: "text-2xl font-semibold tracking-heading md:text-3xl",
} as const;

export function Title({
	as: Tag = "h1",
	size = "md",
	children,
}: {
	as?: ElementType;
	size?: keyof typeof titles;
	children: ReactNode;
}) {
	return <Tag className={titles[size]}>{children}</Tag>;
}

export function Kicker({ children }: { children: ReactNode }) {
	return (
		<p className="font-mono text-xs font-medium uppercase tracking-label text-fg-muted">
			{children}
		</p>
	);
}

/* Dense mono metadata — table heads, badges, row meta, status labels. One
 * scale and tracking for every label that is not a section kicker or field
 * label, so metadata never drifts per view. */
export const metaClass =
	"font-mono text-2xs font-medium uppercase tracking-label";

export function Meta({
	as: Tag = "span",
	className,
	children,
}: {
	as?: ElementType;
	className?: string;
	children: ReactNode;
}) {
	return (
		<Tag className={[metaClass, "text-fg-muted", className ?? ""].join(" ")}>
			{children}
		</Tag>
	);
}

export function Body({ children }: { children: ReactNode }) {
	return (
		<p className="max-w-measure text-sm leading-6 text-fg-muted">{children}</p>
	);
}
