import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/app/auth";
import { tallyVotes } from "@/app/lib/awards/tally";
import { countVoters, getAllVotes } from "@/app/lib/data/awards";
import { createServiceClient } from "@/app/lib/supabase/service";
import { UserRole } from "@/app/types";
import { CATEGORIES } from "@/features/awards/data";

export const metadata: Metadata = {
	title: "Результати — Нагороди но бубс 2026",
	robots: { index: false, follow: false },
};

const percent = (votes: number, total: number) =>
	total > 0 ? Math.round((votes / total) * 100) : 0;

/** /awards/results. Admin and moderator only. */
export default async function Page() {
	await requireRole(UserRole.ADMIN, UserRole.MODERATOR);

	const sb = createServiceClient();
	if (!sb) {
		return (
			<div className="max-w-5xl mx-auto px-4 py-10 font-minecraft">
				<div className="card bg-base-100 p-6">
					Немає ключа SUPABASE_SERVICE_ROLE_KEY — результати недоступні
				</div>
			</div>
		);
	}

	const [rows, voterCount] = await Promise.all([
		getAllVotes(sb),
		countVoters(sb),
	]);
	const tallies = tallyVotes(rows, CATEGORIES);
	const distinct = new Set(rows.map((r) => r.discord_id)).size;

	return (
		<div className="max-w-5xl mx-auto px-4 py-10 font-minecraft">
			<h1 className="text-3xl mb-2">Результати голосування</h1>
			<p className="mb-2">
				Проголосували: {distinct} з {voterCount} виборців
			</p>
			<Link href="/awards" className="link link-hover mb-6 inline-block">
				← До голосування
			</Link>
			<div className="flex flex-col gap-4">
				{tallies.map((t) => {
					const top = t.nominees[0]?.votes ?? 0;
					return (
						<div key={t.id} className="card bg-base-100 p-6">
							<h2 className="text-xl">
								{t.icon} {t.title}
							</h2>
							<p className="text-sm opacity-70 mb-3">Голосів: {t.totalVotes}</p>
							<ul className="flex flex-col gap-2">
								{t.nominees.map((n) => (
									<li key={n.id} className="flex items-center gap-3">
										<span className="w-48 shrink-0 truncate">
											{top > 0 && n.votes === top ? "🏆 " : ""}
											{n.name}
										</span>
										<progress
											className="progress progress-primary flex-1"
											value={n.votes}
											max={top || 1}
										/>
										<span className="w-24 text-right text-sm">
											{n.votes} ({percent(n.votes, t.totalVotes)}%)
										</span>
									</li>
								))}
							</ul>
							{t.unknown.length > 0 && (
								<p className="text-xs opacity-60 mt-3">
									{t.unknown
										.map((u) => `${u.nomineeId}: ${u.votes}`)
										.join(", ")}
								</p>
							)}
						</div>
					);
				})}
			</div>
		</div>
	);
}
