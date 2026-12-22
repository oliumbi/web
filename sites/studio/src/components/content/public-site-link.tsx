import { m } from "@oliumbi/i18n/messages";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { getSite, type SiteId } from "../../model/sites";
import { buttonClassName } from "../ui/button";

/*
 * The public site has a different host than Studio. Production domains are
 * stable; the disposable test host exposes each site as the same subdomain
 * under the Studio host (for example studio.…sslip.io -> zelglihof.…sslip.io).
 */
function resolveOrigin(site: SiteId) {
	const host = window.location.hostname;
	if (host.endsWith(".sslip.io")) {
		const base = host.split(".").slice(1).join(".");
		return `https://${site}.${base}`;
	}
	return `https://${getSite(site).domain}`;
}

export function PublicSiteLink({
	site,
	path = "/",
	label,
	variant = "secondary",
	className,
}: {
	site: SiteId;
	path?: string;
	label?: string;
	variant?: "primary" | "secondary";
	className?: string;
}) {
	const [origin, setOrigin] = useState<string | null>(null);

	useEffect(() => {
		setOrigin(resolveOrigin(site));
	}, [site]);

	if (!origin) return null;

	return (
		<a
			href={`${origin}${path}`}
			target="_blank"
			rel="noreferrer"
			className={buttonClassName({
				variant,
				size: "md",
				className: className ?? "",
			})}
		>
			{label ?? m.studio_open_website()}
			<ArrowUpRight size={16} aria-hidden="true" />
		</a>
	);
}
