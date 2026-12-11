import Link from "next/link";
import { PlayerHead } from "@/app/components/ui";
import { getPlayerStats } from "@/app/lib/data/stats";
import { findProfileName } from "@/app/lib/data/stats-transforms";

type Member = { name: string; role: string };

/** Fill in to show the team on the home page; the section hides while empty. */
export const TEAM: Member[] = [
	{ name: "ILoveMyFroggy", role: "Власник" },
	{ name: "Shurachmur", role: "Адмін, робить арти для сервера" },
	{ name: "Cucumber8071", role: "Модератор / хелпер" },
	{ name: "XartaMC", role: "Хостинг сервера" },
	{ name: "Ego_Virsum", role: "Сайт" },
];

export const HomeTeam = async () => {
	if (TEAM.length === 0) return null;
	// Only players over the 8-hour cut have a profile to link to.
	const { scoreboard } = await getPlayerStats();
	return (
		<section className="mx-auto max-w-5xl px-4 py-12">
			<h2 className="mb-6 text-2xl sm:text-3xl">Команда</h2>
			<ul className="flex flex-wrap justify-center gap-4">
				{TEAM.map((member) => {
					const profile = findProfileName(scoreboard.scores, member.name);
					const card = (
						<>
							<PlayerHead name={member.name} size={56} />
							<div className="min-w-0">
								<p className="font-semibold [overflow-wrap:anywhere]">
									{member.name}
								</p>
								<p className="text-sm text-base-content/60">{member.role}</p>
							</div>
						</>
					);
					const cardClass =
						"flex h-full flex-col items-center gap-3 rounded-box border border-base-content/5 bg-base-100 p-4 text-center";
					return (
						<li
							key={member.name}
							className="w-[calc(50%_-_0.5rem)] sm:w-[calc(33.333%_-_0.667rem)] lg:w-[calc(20%_-_0.8rem)]"
						>
							{profile ? (
								<Link
									href={`/players/${encodeURIComponent(profile)}`}
									className={`${cardClass} transition-colors hover:border-accent/40`}
								>
									{card}
								</Link>
							) : (
								<div className={cardClass}>{card}</div>
							)}
						</li>
					);
				})}
			</ul>
		</section>
	);
};
