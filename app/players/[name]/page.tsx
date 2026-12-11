import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTransitionWrapper } from "@/app/components";
import { getPlayerStats } from "@/app/lib/data/stats";
import { findProfileName, HOURS_STAT } from "@/app/lib/data/stats-transforms";
import { PlayerProfile } from "../player-profile";

type Params = { params: Promise<{ name: string }> };

const readName = async (params: Params["params"]) => {
	const raw = (await params).name;
	try {
		return decodeURIComponent(raw);
	} catch {
		return raw;
	}
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
	const requested = await readName(params);
	const { scoreboard } = await getPlayerStats();
	return { title: findProfileName(scoreboard.scores, requested) ?? requested };
}

const BackLink = () => (
	<Link
		href="/players"
		className="link link-hover text-sm text-base-content/60"
	>
		← Усі гравці
	</Link>
);

export default async function PlayerPage({ params }: Params) {
	const requested = await readName(params);
	const data = await getPlayerStats();
	const scores = data.scoreboard.scores;

	if (Object.keys(scores[HOURS_STAT] ?? {}).length === 0) {
		return (
			<PageTransitionWrapper className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
				<BackLink />
				<p className="mt-6 text-base-content/70">
					Статистика зараз недоступна. Спробуй трохи пізніше.
				</p>
			</PageTransitionWrapper>
		);
	}

	const name = findProfileName(scores, requested);
	if (!name) notFound();

	return (
		<PageTransitionWrapper className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
			<BackLink />
			<div className="mt-4">
				<PlayerProfile name={name} data={data} />
			</div>
		</PageTransitionWrapper>
	);
}
