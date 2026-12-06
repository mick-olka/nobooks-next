"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { backend } from "./backend";
import CategoryCard from "./CategoryCard";
import {
	AWARDS_TITLE,
	CATEGORIES,
	displayStatus,
	formatKyiv,
	GROUPS,
	VOTING,
	votingPhase,
} from "./data";
import { isSelfNominee } from "./self-vote";
import type { AwardsUser, CategoryGroup, MyVotes, VotingPhase } from "./types";

interface Props {
	/**
	 * Pass the user resolved on the server (see app/awards/page.tsx).
	 * `undefined` = not provided, the page will call backend.getCurrentUser().
	 */
	initialUser?: AwardsUser | null;
}

const categories = CATEGORIES.filter((c) => !c.disabled);

const GROUP_ORDER: CategoryGroup[] = ["buildings", "players"];

export default function AwardsPage({ initialUser }: Props) {
	const [user, setUser] = useState<AwardsUser | null | undefined>(initialUser);
	const [votes, setVotes] = useState<MyVotes>({});
	const [pending, setPending] = useState<{
		categoryId: string;
		nomineeId: string;
	} | null>(null);
	const [error, setError] = useState<string | null>(null);
	// Resolved on the client only (the server renders the page per request, so it cannot know the time), then re-checked every 30 s so it
	// opens/closes on time without a reload. null = not known yet: show as open, but don't vote.
	const [phase, setPhase] = useState<VotingPhase | null>(null);
	const loginDialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		// Dev only: ?now=2026-12-15T00:00:00%2B02:00 previews the page at another moment.
		const override =
			process.env.NODE_ENV !== "production"
				? new URLSearchParams(window.location.search).get("now")
				: null;
		const offset =
			override && !Number.isNaN(Date.parse(override))
				? Date.parse(override) - Date.now()
				: 0;
		const tick = () => setPhase(votingPhase(new Date(Date.now() + offset)));
		tick();
		const id = setInterval(tick, 30_000);
		return () => clearInterval(id);
	}, []);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			const u =
				initialUser !== undefined
					? initialUser
					: await backend.getCurrentUser();
			if (cancelled) return;
			setUser(u);
			if (u) {
				try {
					const v = await backend.getMyVotes();
					if (!cancelled) setVotes(v);
				} catch {
					if (!cancelled)
						setError("Не вдалося завантажити твої голоси. Онови сторінку.");
				}
			}
		})().catch(() => !cancelled && setUser(null));
		return () => {
			cancelled = true;
		};
	}, [initialUser]);

	const shownPhase = phase ?? "open";
	const canVote = phase === "open";
	const hasOpenCategories = categories.some(
		(c) => c.status === "open" && c.nominees.length > 0,
	);
	const openCategories = categories.filter(
		(c) =>
			c.status === "open" &&
			shownPhase === "open" &&
			c.nominees.some(
				(n) => !isSelfNominee(c, n, user) || votes[c.id] === n.id,
			),
	);
	const votedCount = openCategories.filter((c) => votes[c.id]).length;

	const handleVote = useCallback(
		async (categoryId: string, nomineeId: string) => {
			if (!user) {
				loginDialog.current?.showModal();
				return;
			}
			if (!canVote) {
				setError(
					phase === "before" && VOTING.opens
						? `Голосування відкриється ${formatKyiv(VOTING.opens)} за Києвом`
						: "Голосування завершено",
				);
				return;
			}
			const prev = votes;
			const removing = votes[categoryId] === nomineeId;
			if (!removing) {
				const category = categories.find((c) => c.id === categoryId);
				const nominee = category?.nominees.find((n) => n.id === nomineeId);
				if (category && nominee && isSelfNominee(category, nominee, user)) {
					setError("Не можна голосувати за себе");
					return;
				}
			}
			const next = { ...votes };
			if (removing) delete next[categoryId];
			else next[categoryId] = nomineeId;

			setPending({ categoryId, nomineeId });
			setVotes(next); // optimistic
			setError(null);
			try {
				if (removing) await backend.clearVote(categoryId);
				else await backend.castVote(categoryId, nomineeId);
			} catch (e) {
				setVotes(prev);
				setError(
					e instanceof Error && e.message
						? e.message
						: "Не вдалося зберегти голос. Спробуй ще раз.",
				);
			} finally {
				setPending(null);
			}
		},
		[canVote, phase, user, votes],
	);

	const phaseNote = !hasOpenCategories
		? null
		: shownPhase === "before" && VOTING.opens
			? `Голосування відкриється ${formatKyiv(VOTING.opens)} за Києвом`
			: shownPhase === "after"
				? "Голосування завершено"
				: VOTING.closes
					? `Голосування триває до ${formatKyiv(VOTING.closes)} за Києвом`
					: null;

	return (
		<div className="font-minecraft">
			{/* ── Hero ───────────────────────────────────── */}
			<section className="relative overflow-hidden bg-base-200">
				<div
					className="absolute inset-0 bg-cover bg-center opacity-25"
					style={{ backgroundImage: "url(/images/bg1.png)" }}
					aria-hidden
				/>
				<div
					className="absolute inset-0 bg-gradient-to-b from-base-200/40 via-base-200/70 to-base-200"
					aria-hidden
				/>
				<div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 py-14 text-center sm:py-20">
					<span className="text-5xl sm:text-6xl" aria-hidden>
						🏆
					</span>
					<h1 className="mt-4 text-3xl font-bold sm:text-5xl">
						{AWARDS_TITLE}
					</h1>
					<p className="mt-3 max-w-xl text-base-content/70">
						Голосуй за найкращі будівлі та гравців цього року. Один голос у
						кожній номінації — його можна змінити, поки голосування відкрите.
					</p>
					{phaseNote && <p className="mt-2 text-sm text-accent">{phaseNote}</p>}

					{/* Login / progress box */}
					<div className="mt-6 w-full max-w-md rounded-box border border-base-content/10 bg-base-300/85 p-4 shadow-lg backdrop-blur-sm">
						{user === undefined ? (
							<span className="loading loading-dots loading-md" />
						) : user ? (
							<div className="flex flex-col items-center gap-2">
								<p>
									Ти увійшов як <span className="text-accent">{user.name}</span>
								</p>
								{openCategories.length > 0 ? (
									<>
										<progress
											className="progress progress-accent w-full"
											value={votedCount}
											max={openCategories.length}
										/>
										<p className="text-sm text-base-content/60">
											Проголосовано: {votedCount} з {openCategories.length}
										</p>
									</>
								) : (
									<p className="text-sm text-base-content/60">
										{!hasOpenCategories
											? "Голосування ще не почалося — номінантів скоро оголосимо"
											: shownPhase === "before"
												? "Поки що можна роздивитися номінантів"
												: "Дякуємо, що голосував!"}
									</p>
								)}
							</div>
						) : (
							<div className="flex flex-col items-center gap-3">
								<p className="text-base-content/80">
									Щоб голосувати, увійди через Discord
								</p>
								<button
									type="button"
									className="btn btn-primary w-56"
									onClick={() => backend.requestLogin()}
								>
									Увійти через Discord
								</button>
							</div>
						)}
					</div>

					{/* Jump links */}
					<nav className="mt-6 flex flex-wrap justify-center gap-2">
						{GROUP_ORDER.filter((g) =>
							categories.some((c) => c.group === g),
						).map((g) => (
							<a key={g} href={`#group-${g}`} className="btn btn-ghost btn-sm">
								{GROUPS[g].title}
							</a>
						))}
					</nav>
				</div>
			</section>

			{/* ── Groups ─────────────────────────────────── */}
			<div className="mx-auto flex max-w-5xl flex-col gap-14 px-4 pt-4 pb-20">
				{GROUP_ORDER.map((g) => {
					const list = categories.filter((c) => c.group === g);
					const active = list.filter(
						(c) => c.status !== "upcoming" && c.nominees.length > 0,
					);
					const upcoming = list.filter((c) => !active.includes(c));
					if (list.length === 0) return null; // whole group disabled
					return (
						<section key={g} id={`group-${g}`} className="scroll-mt-20">
							<div className="mb-6 border-b border-base-content/10 pb-3">
								<h2 className="text-2xl sm:text-3xl">{GROUPS[g].title}</h2>
								<p className="text-base-content/60">{GROUPS[g].subtitle}</p>
							</div>
							{active.length > 0 && (
								<div className="flex flex-col gap-6">
									{active.map((c) => (
										<CategoryCard
											key={c.id}
											category={c}
											status={displayStatus(c.status, shownPhase)}
											user={user}
											myVote={votes[c.id]}
											pending={pending}
											onVote={handleVote}
										/>
									))}
								</div>
							)}
							{upcoming.length > 0 && (
								<div
									className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${active.length ? "mt-6" : ""}`}
								>
									{upcoming.map((c) => (
										<CategoryCard
											key={c.id}
											category={c}
											status={c.status}
											pending={null}
											onVote={handleVote}
										/>
									))}
								</div>
							)}
						</section>
					);
				})}
			</div>

			{/* ── Error toast ────────────────────────────── */}
			{error && (
				<div className="toast toast-center z-50">
					<div role="alert" className="alert alert-error">
						<span>{error}</span>
						<button
							type="button"
							className="btn btn-ghost btn-xs"
							onClick={() => setError(null)}
						>
							✕
						</button>
					</div>
				</div>
			)}

			{/* ── Login required modal ───────────────────── */}
			<dialog ref={loginDialog} className="modal">
				<div className="modal-box text-center">
					<h3 className="text-xl">Потрібно увійти</h3>
					<p className="py-4 text-base-content/70">
						Голосувати можуть лише гравці сервера. Увійди через Discord.
					</p>
					<div className="modal-action justify-center">
						<form method="dialog">
							<button type="submit" className="btn btn-ghost">
								Пізніше
							</button>
						</form>
						<button
							type="button"
							className="btn btn-primary"
							onClick={() => backend.requestLogin()}
						>
							Увійти через Discord
						</button>
					</div>
				</div>
				<form method="dialog" className="modal-backdrop">
					<button type="submit">закрити</button>
				</form>
			</dialog>
		</div>
	);
}
