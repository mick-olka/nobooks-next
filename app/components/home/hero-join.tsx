"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { constants } from "@/app/utils";
import { DiscordIcon } from "../icons/discord";
import { TelegramIcon } from "../icons/telegram";

const EDITIONS = [
	{
		id: "java",
		label: "Java",
		address: constants.JAVA_IP,
		help: "/start/java",
	},
	{
		id: "bedrock",
		label: "Bedrock",
		address: constants.BEDROCK_IP,
		help: "/start/bedrock",
	},
] as const;

type Edition = (typeof EDITIONS)[number]["id"];

/** Players online right now, or null while unknown or when the API is down. */
const useOnline = () => {
	const [online, setOnline] = useState<number | null>(null);

	useEffect(() => {
		let alive = true;
		const load = async () => {
			try {
				const response = await fetch("/api/online", { cache: "no-store" });
				if (!response.ok) throw new Error(`online: ${response.status}`);
				const data: unknown = await response.json();
				if (alive) setOnline(Array.isArray(data) ? data.length : null);
			} catch {
				if (alive) setOnline(null);
			}
		};
		load();
		const id = window.setInterval(load, 30_000);
		return () => {
			alive = false;
			window.clearInterval(id);
		};
	}, []);

	return online;
};

const glass = "border border-white/10 bg-black/45 shadow-lg backdrop-blur-md";

/** Hero controls: one card with the edition switch, the address and the main button. */
export const HeroJoin = () => {
	const [edition, setEdition] = useState<Edition>("java");
	const online = useOnline();
	const current = EDITIONS.find((item) => item.id === edition) ?? EDITIONS[0];

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(current.address);
			toast("Адресу скопійовано", { position: "bottom-right" });
		} catch {
			toast("Не вдалося скопіювати", { position: "bottom-right" });
		}
	};

	return (
		<div className="flex w-full max-w-md flex-col items-center gap-4">
			<div className={`w-full rounded-box p-2 ${glass}`}>
				<fieldset className="grid grid-cols-2 gap-1 rounded-field bg-white/5 p-1 text-sm">
					<legend className="sr-only">Версія гри</legend>
					{EDITIONS.map((item) => {
						const active = item.id === edition;
						return (
							<button
								key={item.id}
								type="button"
								aria-pressed={active}
								onClick={() => setEdition(item.id)}
								className={`rounded-field py-1.5 transition-colors ${
									active
										? "bg-base-content text-base-100"
										: "text-base-content/70 hover:text-base-content"
								}`}
							>
								{item.label}
							</button>
						);
					})}
				</fieldset>
				<button
					type="button"
					onClick={copy}
					title="Скопіювати адресу"
					className="group flex w-full min-w-0 items-center justify-center gap-2 px-2 py-4 font-minecraft text-lg sm:text-xl"
				>
					<span className="truncate">{current.address}</span>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						className="size-5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<title>Скопіювати</title>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
						/>
					</svg>
				</button>
				<Link
					href="/start"
					className="btn btn-accent btn-lg w-full font-minecraft text-lg"
				>
					Почати грати
				</Link>
				<p className="flex items-center justify-center gap-2 pt-2 pb-1 text-sm text-base-content/60">
					{online ? (
						<>
							<span className="size-2 rounded-full bg-success" aria-hidden />
							<span>{online} онлайн</span>
							<span aria-hidden>·</span>
						</>
					) : null}
					<Link
						href={current.help}
						className="underline-offset-4 hover:text-base-content hover:underline"
					>
						Проблеми з підключенням?
					</Link>
				</p>
			</div>
			<div className="flex gap-3">
				<a
					href={constants.DISCORD_URL}
					target="_blank"
					rel="noreferrer"
					className={`btn btn-sm gap-2 hover:bg-black/60 ${glass}`}
				>
					<DiscordIcon />
					Discord
				</a>
				<a
					href={constants.TELEGRAM_URL}
					target="_blank"
					rel="noreferrer"
					className={`btn btn-sm gap-2 hover:bg-black/60 ${glass}`}
				>
					<TelegramIcon />
					Telegram
				</a>
			</div>
		</div>
	);
};
