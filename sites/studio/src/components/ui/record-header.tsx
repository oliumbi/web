import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useRecordBreadcrumb } from "../breadcrumb";
import { Button } from "./button";
import { Body, Kicker, Title } from "./text";

/*
 * The header of a record workspace (create, detail, read-only detail). The
 * kicker row carries the destination-named back control on its trailing edge,
 * so the title starts immediately below without an extra row pushing it down.
 * The header contributes the record label to the top-bar breadcrumb (unless
 * `breadcrumb` is false, as in nested related collections). Actions stay in
 * the form rail; this header only orients and provides the exit.
 */
export function RecordHeader({
	backLabel,
	onBack,
	kicker,
	title,
	description,
	aside,
	breadcrumb = true,
}: {
	backLabel?: string;
	onBack?: () => void;
	kicker: string;
	title: string;
	description?: ReactNode;
	aside?: ReactNode;
	breadcrumb?: boolean;
}) {
	useRecordBreadcrumb(title, breadcrumb);
	return (
		<header className="grid gap-2 border-b border-line pb-5">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Kicker>{kicker}</Kicker>
				{onBack && backLabel ? (
					<Button
						variant="ghost"
						size="sm"
						className="-mr-3 w-fit"
						onClick={onBack}
					>
						<ArrowLeft size={16} aria-hidden="true" />
						{backLabel}
					</Button>
				) : null}
			</div>
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div className="grid min-w-0 max-w-measure gap-2">
					<Title as="h1" size="lg">
						<span className="break-words">{title}</span>
					</Title>
					{description ? <Body>{description}</Body> : null}
				</div>
				{aside ? <div className="shrink-0">{aside}</div> : null}
			</div>
		</header>
	);
}
