import type { FC } from "react";
import { MinecraftLights } from "@/app/components/season";
import type { Season } from "@/app/lib/season";
import { Logo } from "./logo";
import { DesktopNav, Menu, type NavLink } from "./menu";

type LayoutHeaderProps = {
	userName?: string;
	season?: Season;
};

const START: NavLink = { name: "Почати грати", href: "/start" };
const ACCOUNT: NavLink = { name: "Кабінет", href: "/profile" };
const MAIN_LINKS: NavLink[] = [
	{ name: "Правила", href: "/rules" },
	{ name: "Карта", href: "/map" },
	{ name: "Вікі", href: "/wiki" },
];
const MORE_LINKS: NavLink[] = [
	{ name: "Додатки", href: "/features" },
	{ name: "Голосовий чат", href: "/voice" },
];
const ALL_LINKS: NavLink[] = [START, ...MAIN_LINKS, ...MORE_LINKS, ACCOUNT];

export const LayoutHeader: FC<LayoutHeaderProps> = ({ userName, season }) => {
	return (
		<header className="relative z-40">
			<nav className="navbar bg-base-100 px-2 sm:px-4">
				<div className="navbar-start">
					<Logo logoName={userName || "no boobs"} season={season} />
				</div>
				<div className="navbar-end">
					<DesktopNav
						cta={START}
						links={MAIN_LINKS}
						more={MORE_LINKS}
						account={ACCOUNT}
					/>
					<Menu links={ALL_LINKS} />
				</div>
			</nav>
			{season === "winter" && <MinecraftLights />}
		</header>
	);
};
