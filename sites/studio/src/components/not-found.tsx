import { m } from "@oliumbi/i18n/messages";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ScanLine } from "lucide-react";
import { StudioBrand } from "./ui/brand";
import { Button } from "./ui/button";
import { MessageScreen } from "./ui/message-screen";
import { Body, Kicker, Title } from "./ui/text";

export function NotFound() {
	return (
		<MessageScreen
			brand={<StudioBrand />}
			code={
				<>
					<ScanLine size={16} aria-hidden="true" />
					<span>{m.studio_error_kicker()}</span>
				</>
			}
		>
			<Kicker>{m.studio_system()}</Kicker>
			<Title as="h1">{m.studio_not_found_title()}</Title>
			<Body>{m.studio_not_found_description()}</Body>
			<div>
				<Button
					variant="primary"
					render={
						<Link
							to="/"
							search={{
								site: "zelglihof",
								area: "site",
								section: "overview",
								mode: "list",
							}}
						/>
					}
				>
					<ArrowLeft size={15} aria-hidden="true" />
					{m.studio_back_to_studio()}
				</Button>
			</div>
		</MessageScreen>
	);
}
