import Link from "next/link";
import type { FC } from "react";
import { SeasonalEdge } from "@/app/components/season";
import type { Season } from "@/app/lib/season";
import { constants } from "@/app/utils";
import { DiscordIcon } from "../icons/discord";
import { TelegramIcon } from "../icons/telegram";

const ADMIN_TELEGRAM_URL = "https://t.me/froggyfroggs";

const InstagramIcon = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="24"
		height="24"
		viewBox="0 0 24 24"
		className="fill-current"
		aria-hidden="true"
	>
		<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
	</svg>
);

const SOCIALS = [
	{ name: "Discord", href: constants.DISCORD_URL, icon: <DiscordIcon /> },
	{ name: "Telegram", href: constants.TELEGRAM_URL, icon: <TelegramIcon /> },
	{ name: "Instagram", href: constants.INSTAGRAM_URL, icon: <InstagramIcon /> },
];

const COLUMNS = [
	{
		title: "Гра",
		links: [
			{ name: "Почати грати", href: "/start" },
			{ name: "Правила", href: "/rules" },
			{ name: "Карта", href: "/map" },
			{ name: "Вікі", href: "/wiki" },
		],
	},
	{
		title: "Спільнота",
		links: [
			{ name: "Новини", href: "/history" },
			{ name: "Стіна слави", href: "/stats" },
			{ name: "Гравці", href: "/players" },
			{ name: "Голосовий чат", href: "/voice" },
			{ name: "Підтримай сервер", href: "/wiki/hats" },
		],
	},
];

export const LayoutFooter: FC<{ season?: Season }> = ({ season }) => {
	return (
		<footer className="relative bg-base-300 text-base-content">
			{season && <SeasonalEdge season={season} placement="above" />}
			<div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
				<div className="space-y-3">
					<p className="font-minecraft text-xl">no boobs</p>
					<p className="text-sm text-base-content/70">
						Український ванільний+ сервер для Java та Bedrock.
						<br />
						Версії {constants.VERSION}
					</p>
					<ul className="flex gap-4">
						{SOCIALS.map((social) => (
							<li key={social.name}>
								<a
									href={social.href}
									target="_blank"
									rel="noreferrer"
									aria-label={social.name}
									title={social.name}
									className="opacity-70 transition-opacity hover:opacity-100"
								>
									{social.icon}
								</a>
							</li>
						))}
					</ul>
				</div>
				{COLUMNS.map((column) => (
					<nav key={column.title} aria-label={column.title}>
						<p className="mb-3 text-sm font-semibold uppercase tracking-wide text-base-content/50">
							{column.title}
						</p>
						<ul className="space-y-2">
							{column.links.map((link) => (
								<li key={link.href}>
									<Link className="link link-hover" href={link.href}>
										{link.name}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				))}
			</div>
			<div className="border-t border-base-content/10">
				<p className="mx-auto max-w-5xl px-6 py-4 text-sm text-base-content/60">
					Питання до адміністрації:{" "}
					<a
						className="link link-hover"
						href={ADMIN_TELEGRAM_URL}
						target="_blank"
						rel="noreferrer"
					>
						@froggyfroggs
					</a>{" "}
					у Telegram
				</p>
			</div>
		</footer>
	);
};
