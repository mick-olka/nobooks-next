"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useClickOutside } from "@/app/utils/hooks/use-click-outside";

export type NavLink = { name: string; href: string };

const isActive = (pathname: string, href: string) =>
	pathname === href || pathname.startsWith(`${href}/`);

/** A <details> dropdown that closes on outside click and after picking a link. */
const useDropdown = () => {
	const ref = useRef<HTMLDetailsElement>(null);
	const close = () => {
		if (ref.current) {
			ref.current.open = false;
		}
	};
	useClickOutside(ref as unknown as React.RefObject<HTMLElement>, close);
	return { ref, close };
};

type DropdownListProps = {
	links: NavLink[];
	pathname: string;
	onPick: () => void;
};

const DropdownList = ({ links, pathname, onPick }: DropdownListProps) => (
	<ul className="dropdown-content menu bg-base-100 rounded-box z-50 max-h-[calc(100vh-5rem)] w-56 flex-nowrap overflow-y-auto p-2 shadow">
		{links.map((link) => (
			<li key={link.href}>
				<Link
					href={link.href}
					onClick={onPick}
					className={isActive(pathname, link.href) ? "menu-active" : ""}
				>
					{link.name}
				</Link>
			</li>
		))}
	</ul>
);

type DesktopNavProps = {
	cta: NavLink;
	links: NavLink[];
	more: NavLink[];
	account: NavLink;
};

/** Short horizontal nav for wide screens: CTA, main links, "Ще" and the account icon. */
export const DesktopNav = ({ cta, links, more, account }: DesktopNavProps) => {
	const pathname = usePathname();
	const { ref, close } = useDropdown();
	const moreActive = more.some((link) => isActive(pathname, link.href));
	const accountActive = isActive(pathname, account.href);
	// The home hero has its own big start button, so don't repeat the accent one here.
	const onHome = pathname === "/";

	return (
		<ul className="hidden items-center gap-1 lg:flex">
			{links.map((link) => {
				const active = isActive(pathname, link.href);
				return (
					<li key={link.href}>
						<Link
							href={link.href}
							aria-current={active ? "page" : undefined}
							className={`btn btn-ghost btn-sm whitespace-nowrap ${active ? "btn-active" : ""}`}
						>
							{link.name}
						</Link>
					</li>
				);
			})}
			<li>
				<details className="dropdown dropdown-end" ref={ref}>
					<summary
						className={`btn btn-ghost btn-sm ${moreActive ? "btn-active" : ""}`}
					>
						Ще
						<svg
							xmlns="http://www.w3.org/2000/svg"
							className="h-3 w-3"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							aria-hidden="true"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth="3"
								d="M6 9l6 6 6-6"
							/>
						</svg>
					</summary>
					<DropdownList links={more} pathname={pathname} onPick={close} />
				</details>
			</li>
			<li className={onHome ? "" : "ml-2"}>
				<Link
					href={cta.href}
					aria-current={isActive(pathname, cta.href) ? "page" : undefined}
					className={
						onHome
							? "btn btn-ghost btn-sm whitespace-nowrap"
							: "btn btn-accent btn-sm whitespace-nowrap font-minecraft"
					}
				>
					{cta.name}
				</Link>
			</li>
			<li>
				<Link
					href={account.href}
					aria-label={account.name}
					title={account.name}
					aria-current={accountActive ? "page" : undefined}
					className={`btn btn-ghost btn-sm btn-circle ${accountActive ? "btn-active" : ""}`}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						className="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						aria-hidden="true"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
						/>
					</svg>
				</Link>
			</li>
		</ul>
	);
};

/** Dropdown with every link, shown on narrow screens. */
export const Menu = ({ links }: { links: NavLink[] }) => {
	const pathname = usePathname();
	const { ref, close } = useDropdown();
	return (
		<details className="dropdown dropdown-end lg:hidden" ref={ref}>
			<summary className="btn m-1 btn-ghost btn-circle" aria-label="Меню">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					className="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<title>Меню</title>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						d="M4 6h16M4 12h16M4 18h16"
					/>
				</svg>
			</summary>
			<DropdownList links={links} pathname={pathname} onPick={close} />
		</details>
	);
};
