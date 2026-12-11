"use client";

import NomineeCard from "./NomineeCard";
import { isSelfNominee } from "./self-vote";
import type { AwardsUser, Category, DisplayStatus } from "./types";

interface Props {
	category: Category;
	/** Status to show, with the voting window applied (see displayStatus in data.ts). */
	status: DisplayStatus;
	user?: AwardsUser | null;
	myVote?: string;
	pending: { categoryId: string; nomineeId: string } | null;
	onVote: (categoryId: string, nomineeId: string) => void;
}

const STATUS_BADGE = {
	upcoming: { text: "Скоро", cls: "badge-ghost" },
	soon: { text: "Скоро відкриється", cls: "badge-ghost" },
	open: { text: "Голосування відкрите", cls: "badge-accent badge-outline" },
	closed: { text: "Завершено", cls: "badge-neutral" },
} as const;

export default function CategoryCard({
	category,
	status,
	user,
	myVote,
	pending,
	onVote,
}: Props) {
	const badge = STATUS_BADGE[status];
	const isEmpty =
		category.status === "upcoming" || category.nominees.length === 0;
	const busy = pending?.categoryId === category.id;

	// Compact tile while nominees aren't announced yet
	if (isEmpty) {
		return (
			<section
				id={category.id}
				className="flex scroll-mt-24 flex-col items-center gap-2 rounded-box border border-dashed border-base-content/15 bg-base-300/85 p-5 text-center"
			>
				<span className="text-4xl leading-none" aria-hidden>
					{category.icon}
				</span>
				<h3 className="text-lg leading-tight">{category.title}</h3>
				{category.hint && (
					<p className="-mt-1 text-sm text-base-content/60">{category.hint}</p>
				)}
				<span className="badge badge-ghost badge-sm mt-auto">
					{category.group === "players"
						? "Номінуємо в грудні"
						: "Номінантів ще не оголошено"}
				</span>
			</section>
		);
	}

	const hasMultiMedia = category.nominees.some((n) => {
		const videos = (n.videos ?? []).filter(Boolean);
		if (videos.length > 0) return videos.length > 1;
		const images = new Set<string>();
		if (n.image) images.add(n.image);
		for (const url of n.images ?? []) if (url) images.add(url);
		return images.size > 1;
	});

	return (
		<section
			id={category.id}
			className="scroll-mt-24 rounded-box border border-base-content/10 bg-base-300/85 p-4 shadow-lg sm:p-6"
		>
			<header className="flex flex-wrap items-start gap-3">
				<span className="text-3xl leading-none" aria-hidden>
					{category.icon}
				</span>
				<div className="min-w-0 flex-1">
					<h3 className="text-xl sm:text-2xl">{category.title}</h3>
					{category.hint && (
						<p className="text-sm text-base-content/60">{category.hint}</p>
					)}
				</div>
				<div className="flex items-center gap-2">
					{myVote && (
						<span className="badge badge-success badge-sm">
							✓ Проголосовано
						</span>
					)}
					<span className={`badge badge-sm ${badge.cls}`}>{badge.text}</span>
				</div>
			</header>

			<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{category.nominees.map((n) => (
					<NomineeCard
						key={n.id}
						nominee={n}
						group={category.group}
						status={status}
						isMine={myVote === n.id}
						isSelf={isSelfNominee(category, n, user)}
						isPending={busy && pending?.nomineeId === n.id}
						disabled={busy}
						reserveThumbStrip={hasMultiMedia}
						onVote={() => onVote(category.id, n.id)}
					/>
				))}
			</div>
		</section>
	);
}
