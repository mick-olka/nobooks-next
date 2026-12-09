import Link from "next/link";
import { PlayerHead } from "@/app/components/ui/player-head";
import { getPlayerStats } from "@/app/lib/data/stats";
import {
	DEATH_RATE_STAT,
	formatStat,
	topPlayers,
} from "@/app/lib/data/stats-transforms";
import { cn } from "@/app/utils/cn";

/** Translated stat names from stats-transforms; the unit sits in the card title. */
type Board = {
	label: string;
	stat: string;
	unit?: string;
	divide?: number;
	ascending?: boolean;
};

const BOARDS: Board[] = [
	{ label: "Час у грі", stat: "Зіграно годин", unit: "год" },
	{
		label: "Пройдено",
		stat: "Пройдено відстань (блоків)",
		unit: "км",
		// a block is a metre; seven-digit block counts squeeze the names
		divide: 1000,
	},
	{ label: "Риболови", stat: "Спіймано риби", unit: "риб" },
	{
		label: "Найменше смертей",
		stat: DEATH_RATE_STAT,
		unit: "за год",
		ascending: true,
	},
];

const MEDALS = ["text-amber-300", "text-slate-300", "text-amber-600"];

export const HomeLeaderboard = async () => {
	const data = await getPlayerStats();
	const scores = data.scoreboard.scores;

	const boards = BOARDS.map((board) => ({
		...board,
		rows: topPlayers(scores, board.stat, 5, board.ascending).map((row) => ({
			...row,
			value: board.divide
				? String(Math.round(Number(row.value.replace(/,/g, "")) / board.divide))
				: row.value,
		})),
	})).filter((board) => board.rows.length > 0);

	if (boards.length === 0) return null;

	return (
		<section className="mx-auto max-w-5xl px-4 py-12">
			<div className="mb-6 flex flex-wrap items-end justify-between gap-2">
				<div>
					<h2 className="text-2xl sm:text-3xl">Стіна слави</h2>
					{data.totalHours !== undefined && (
						<p className="mt-1 text-sm text-base-content/60">
							Разом награно {formatStat(String(data.totalHours))} год
						</p>
					)}
				</div>
				<div className="flex gap-4 text-sm">
					<Link href="/players" className="link link-hover">
						Гравці
					</Link>
					<Link href="/stats" className="link link-hover">
						Уся статистика
					</Link>
				</div>
			</div>
			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{boards.map((board) => (
					<div
						key={board.label}
						className="rounded-box border border-base-content/5 bg-base-100 p-4"
					>
						<h3 className="mb-3 flex min-h-12 items-start justify-between gap-2 font-semibold">
							<span>{board.label}</span>
							{board.unit && (
								<span className="shrink-0 pt-0.5 text-xs font-normal text-base-content/50">
									{board.unit}
								</span>
							)}
						</h3>
						<ol>
							{board.rows.map((row, index) => (
								<li
									key={row.player}
									className={cn(
										"flex items-center gap-2 py-1.5 text-sm",
										MEDALS[index] ?? "text-base-content/80",
									)}
								>
									<span className="w-5 shrink-0 tabular-nums opacity-60">
										{index + 1}
									</span>
									<PlayerHead name={row.player} size={20} />
									<Link
										href={`/players/${encodeURIComponent(row.player)}`}
										className="min-w-0 flex-1 truncate hover:underline"
									>
										{row.player}
									</Link>
									{data.online[row.player] === true && (
										<span
											className="status status-success"
											role="img"
											aria-label="онлайн"
										/>
									)}
									<span className="shrink-0 tabular-nums">
										{formatStat(row.value)}
									</span>
								</li>
							))}
						</ol>
					</div>
				))}
			</div>
		</section>
	);
};
