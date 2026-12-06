import { isSelfNominee } from "@/features/awards/self-vote";
import type { Category, VotingPhase } from "@/features/awards/types";

export const VOTE_ERRORS = {
	notLoggedIn: "Потрібно увійти",
	notVoter: "Тебе немає в списку виборців",
	notStarted: "Голосування ще не почалося",
	ended: "Голосування завершено",
	categoryClosed: "Ця номінація закрита для голосування",
	unknownNominee: "Такого номінанта немає в цій номінації",
	selfVote: "Не можна голосувати за себе",
	saveFailed: "Не вдалося зберегти голос. Спробуй ще раз.",
} as const;

export interface Voter {
	discordId: string;
	minecraftName: string | null;
}

export type RuleResult = { ok: true } | { ok: false; error: string };

const fail = (error: string): RuleResult => ({ ok: false, error });

function checkBase(input: {
	categoryId: string;
	voter: Voter | null;
	phase: VotingPhase;
	categories: Category[];
}): RuleResult {
	if (!input.voter) return fail(VOTE_ERRORS.notVoter);
	if (input.phase === "before") return fail(VOTE_ERRORS.notStarted);
	if (input.phase === "after") return fail(VOTE_ERRORS.ended);
	const category = input.categories.find((c) => c.id === input.categoryId);
	if (!category || category.disabled || category.status !== "open") {
		return fail(VOTE_ERRORS.categoryClosed);
	}
	return { ok: true };
}

export function checkVote(input: {
	categoryId: string;
	nomineeId: string;
	voter: Voter | null;
	phase: VotingPhase;
	categories: Category[];
}): RuleResult {
	const base = checkBase(input);
	if (!base.ok) return base;

	const category = input.categories.find((c) => c.id === input.categoryId);
	const nominee = category?.nominees.find((n) => n.id === input.nomineeId);
	if (!category || !nominee) return fail(VOTE_ERRORS.unknownNominee);

	const voter = input.voter;
	if (
		voter &&
		isSelfNominee(category, nominee, {
			id: voter.discordId,
			name: voter.minecraftName ?? "",
			minecraftName: voter.minecraftName ?? undefined,
		})
	) {
		return fail(VOTE_ERRORS.selfVote);
	}
	return { ok: true };
}

export function checkClear(input: {
	categoryId: string;
	voter: Voter | null;
	phase: VotingPhase;
	categories: Category[];
}): RuleResult {
	return checkBase(input);
}
