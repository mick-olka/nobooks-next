import { TEAM } from "@/app/components/home/team";
import { PlayerHead } from "@/app/components/ui/player-head";
import {
	ASCENDING_STATS,
	displayStat,
	formatStat,
	HOURS_STAT,
	type PlayerRank,
	playerRanks,
} from "@/app/lib/data/stats-transforms";
import type { StatsData } from "@/app/types";

/** Best places first; a zero on a "more is better" stat isn't worth showing off. */
function pickHighlights(ranks: PlayerRank[]): PlayerRank[] {
	return ranks
		.filter(
			(rank) =>
				rank.stat !== HOURS_STAT &&
				(ASCENDING_STATS.has(rank.stat) ||
					Number.parseFloat(rank.value.replace(/,/g, "")) > 0),
		)
		.sort((a, b) => a.rank - b.rank || b.of - a.of)
		.slice(0, 3);
}

type Props = {
	/** The name exactly as the scoreboard spells it. */
	name: string;
	data: StatsData;
	/** The Кабінет already has an h1, so the name drops to h2 there. */
	titleAs?: "h1" | "h2";
};

/** Head, best places and every stat for one player; shared by /players/[name] and the Кабінет. */
export const PlayerProfile = ({ name, data, titleAs = "h1" }: Props) => {
	const scores = data.scoreboard.scores;
	const ranks = playerRanks(scores, name);
	const highlights = pickHighlights(ranks);
	const role = TEAM.find(
		(member) => member.name.toLowerCase() === name.toLowerCase(),
	)?.role;
	const hours = scores[HOURS_STAT]?.[name];
	const Title = titleAs;

	return (
		<>
			<header className="mb-8 flex flex-col items-start gap-4 rounded-box border border-base-content/5 bg-base-100 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
				<PlayerHead name={name} size={88} className="shadow-lg" />
				<div className="min-w-0">
					<Title className="font-minecraft text-3xl [overflow-wrap:anywhere] sm:text-4xl">
						{name}
					</Title>
					<p className="mt-1 text-base-content/70">
						{role && <span>{role} · </span>}
						{hours && `${formatStat(hours)} год у грі`}
					</p>
					{data.online[name] === true && (
						<span className="badge badge-success badge-sm mt-2">
							зараз онлайн
						</span>
					)}
				</div>
			</header>

			{highlights.length > 0 && (
				<section className="mb-8">
					<h2 className="mb-4 text-2xl">Найкращі місця</h2>
					<ul className="grid gap-4 sm:grid-cols-3">
						{highlights.map((rank) => {
							const shown = displayStat(rank.stat, rank.value);
							return (
								<li
									key={rank.stat}
									className="rounded-box border border-base-content/5 bg-base-100 p-5"
								>
									<p className="font-minecraft text-3xl text-accent">
										#{rank.rank}
										<span className="text-base text-base-content/40">
											{" "}
											/ {rank.of}
										</span>
									</p>
									<p className="mt-2 font-semibold">{shown.label}</p>
									<p className="text-sm text-base-content/60">
										{shown.value} {shown.unit}
									</p>
								</li>
							);
						})}
					</ul>
				</section>
			)}

			<section>
				<h2 className="mb-4 text-2xl">Уся статистика</h2>
				<ul className="grid rounded-box border border-base-content/5 bg-base-100 px-5 py-2 sm:grid-cols-2 sm:gap-x-10">
					{ranks.map((rank) => {
						const shown = displayStat(rank.stat, rank.value);
						return (
							<li
								key={rank.stat}
								className="flex items-baseline gap-3 border-b border-base-content/5 py-2.5 text-sm"
							>
								<span className="min-w-0 flex-1 text-base-content/70">
									{shown.label}
								</span>
								<span className="shrink-0 tabular-nums">
									{shown.value}
									{shown.unit && (
										<span className="text-base-content/50"> {shown.unit}</span>
									)}
								</span>
								<span className="w-14 shrink-0 text-right text-xs tabular-nums text-base-content/40">
									#{rank.rank} / {rank.of}
								</span>
							</li>
						);
					})}
				</ul>
			</section>
		</>
	);
};
