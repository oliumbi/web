import { m } from "@oliumbi/i18n/messages";
import { MenuIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { StudioNavigation, StudioWorkspace } from "../model/navigation";
import { AccountButton, SignOutButton } from "./account-controls";
import { RecordBreadcrumbContext } from "./breadcrumb";
import { AccountNotificationBell } from "./notification-bell";
import { StudioBrand } from "./ui/brand";
import { IconButton } from "./ui/button";
import { Drawer, DrawerClose } from "./ui/drawer";
import { Sidebar, SidebarHeader } from "./ui/sidebar";
import { TopBar, type TopBarCrumb } from "./ui/top-bar";
import { WorkspaceNavigation } from "./workspace-navigation";

/*
 * The application frame: navigation rail on the left, context bar and content
 * on the right. The rail holds navigation only; the top bar carries the
 * breadcrumb trail plus the notification bell, account and sign-out controls.
 * Structure only; every visual detail is a leaf in `ui/`.
 */
export function AppShell({
	workspace,
	navigation: actions,
	actor,
	onLogout,
	logoutPending,
	children,
}: {
	workspace: StudioWorkspace;
	navigation: StudioNavigation;
	actor: { displayName: string };
	onLogout: () => void;
	logoutPending: boolean;
	children: ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const [recordLabel, setRecordLabel] = useState<string | null>(null);
	const main = useRef<HTMLElement>(null);
	const crumbs = workspaceCrumbs(workspace, recordLabel, actions);
	const viewKey = `${workspace.site.id}:${workspace.area}:${workspace.section}`;
	const lastViewKey = useRef(viewKey);
	useEffect(() => {
		if (lastViewKey.current === viewKey) return;
		lastViewKey.current = viewKey;
		setRecordLabel(null);
		window.scrollTo({ top: 0 });
		main.current?.focus({ preventScroll: true });
	}, [viewKey]);

	return (
		<RecordBreadcrumbContext.Provider value={setRecordLabel}>
			<div className="flex min-h-dvh">
				<a
					className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-skip-link)] focus:rounded-sm focus:bg-fg focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-medium focus:uppercase focus:tracking-label focus:text-bg"
					href="#main"
				>
					{m.skip_to_content()}
				</a>
				<Sidebar>
					<SidebarHeader>
						<StudioBrand
							compact
							onClick={() => actions.selectSite(workspace.site.id)}
						/>
					</SidebarHeader>
					<div className="min-h-0 flex-1 overflow-y-auto">
						<WorkspaceNavigation
							workspace={workspace}
							navigation={actions}
							onNavigate={() => undefined}
						/>
					</div>
				</Sidebar>

				<Drawer open={open} onOpenChange={setOpen} title={m.navigation()}>
					<SidebarHeader action={<DrawerClose label={m.close()} />}>
						<StudioBrand compact />
					</SidebarHeader>
					<div className="min-h-0 flex-1 overflow-y-auto">
						<WorkspaceNavigation
							workspace={workspace}
							navigation={actions}
							onNavigate={() => setOpen(false)}
						/>
					</div>
				</Drawer>

				<div className="flex min-w-0 flex-1 flex-col">
					<TopBar
						leading={
							<IconButton
								label={m.open_navigation()}
								className="md:hidden"
								onClick={() => setOpen(true)}
							>
								<MenuIcon size={18} aria-hidden="true" />
							</IconButton>
						}
						crumbs={crumbs}
						trailing={
							<>
								<AccountNotificationBell
									active={workspace.area === "notifications"}
									onClick={() => actions.openNotifications()}
								/>
								<AccountButton
									displayName={actor.displayName}
									onClick={() => actions.openProfile()}
								/>
								<SignOutButton onLogout={onLogout} pending={logoutPending} />
							</>
						}
					/>
					<main
						ref={main}
						id="main"
						tabIndex={-1}
						className="mx-auto w-full max-w-[90rem] scroll-mt-16 px-4 py-8 md:px-8 md:py-10"
					>
						{children}
					</main>
				</div>
			</div>
		</RecordBreadcrumbContext.Provider>
	);
}

/*
 * The top-bar trail is derived from the workspace plus the record label the
 * active RecordHeader contributes. Ancestors navigate to their real
 * destination: the site name returns to the site overview, the section label
 * returns to its list (clearing any record selection). Group roots without a
 * destination (System, Konto) stay plain labels.
 */
function workspaceCrumbs(
	workspace: StudioWorkspace,
	recordLabel: string | null,
	actions: StudioNavigation,
): TopBarCrumb[] {
	const { site, area, section } = workspace;
	if (area === "profile") {
		return [
			{ label: m.studio_account_area() },
			{ label: m.studio_my_profile(), current: true },
		];
	}
	if (area === "notifications") {
		return [
			{ label: m.studio_account_area() },
			{ label: m.studio_notifications(), current: true },
		];
	}
	if (area === "administration") {
		const sectionLabel =
			section === "messages"
				? m.studio_messages()
				: section === "audit"
					? m.studio_audit()
					: m.studio_accounts();
		return [
			{ label: m.studio_system() },
			{
				label: sectionLabel,
				current: recordLabel === null,
				onClick: recordLabel ? () => actions.selectSection(section) : undefined,
			},
			...(recordLabel ? [{ label: recordLabel, current: true }] : []),
		];
	}
	const sectionLabel =
		site.sections.find((item) => item.id === section)?.label() ?? "";
	return [
		{ label: site.name, onClick: () => actions.selectSite(site.id) },
		{
			label: sectionLabel,
			current: recordLabel === null,
			onClick: recordLabel ? () => actions.selectSection(section) : undefined,
		},
		...(recordLabel ? [{ label: recordLabel, current: true }] : []),
	];
}
