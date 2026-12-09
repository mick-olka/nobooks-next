import type { Metadata } from "next";
import Link from "next/link";
import { PageTransitionWrapper } from "@/app/components";
import { PageHeader } from "@/app/components/ui/page-header";
import { PlayerHead } from "@/app/components/ui/player-head";
import { getPlayerStats } from "@/app/lib/data/stats";
import {
	formatStat,
	HOURS_STAT,
	topPlayers,
} from "@/app/lib/data/stats-transforms";

export const metadata: Metadata = {
	title: "Гравці",
};

export default async function PlayersPage() {
	const data = await getPlayerStats();
	const players = topPlayers(data.scoreboard.scores, HOURS_STAT, Infinity);

	return (
		<PageTransitionWrapper className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
			<PageHeader title="Гравці">
				Усі, хто награв на сервері понад 8 годин.
			</PageHeader>
			{players.length === 0 ? (
				<p className="text-base-content/70">
					Статистика зараз недоступна. Спробуй трохи пізніше.
				</p>
			) : (
				<ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{players.map(({ player, value }) => (
						<li key={player}>
							<Link
								href={`/players/${encodeURIComponent(player)}`}
								className="group flex items-center gap-3 rounded-box border border-base-content/5 bg-base-100 p-3 transition-colors hover:border-accent/40"
							>
								<PlayerHead name={player} size={40} />
								<span className="min-w-0 flex-1">
									<span className="block truncate font-semibold transition-colors group-hover:text-accent">
										{player}
									</span>
									<span className="block text-sm text-base-content/60">
										{formatStat(value)} год у грі
									</span>
								</span>
								{data.online[player] === true && (
									<span className="badge badge-success badge-sm">онлайн</span>
								)}
							</Link>
						</li>
					))}
				</ul>
			)}
		</PageTransitionWrapper>
	);
}
