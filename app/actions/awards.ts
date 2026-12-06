"use server";

import { z } from "zod";
import { getAwardsViewer } from "@/app/lib/awards/session";
import {
	checkClear,
	checkVote,
	type RuleResult,
	VOTE_ERRORS,
	type Voter,
} from "@/app/lib/awards/vote-rules";
import {
	type AwardsClient,
	deleteVote,
	findVoter,
	getVotesFor,
	saveVote,
} from "@/app/lib/data/awards";
import { createServiceClient } from "@/app/lib/supabase/service";
import { CATEGORIES, votingPhase } from "@/features/awards/data";
import type { AwardsUser, MyVotes } from "@/features/awards/types";

export type AwardsActionResult = RuleResult;

const idSchema = z.string().trim().min(1).max(100);

/**
 * Invalid input becomes "", which matches no category or nominee, so the vote rules
 * reject it with categoryClosed / unknownNominee after the login, voter and phase checks.
 */
function parseId(value: unknown): string {
	const parsed = idSchema.safeParse(value);
	return parsed.success ? parsed.data : "";
}

const fail = (error: string): AwardsActionResult => ({ ok: false, error });

type VoterContext = { client: AwardsClient; discordId: string; voter: Voter };

/**
 * Resolves the voter from the session. The Discord ID always comes from the session,
 * and the voter is read again from awards_voters on every write.
 */
async function resolveVoter(): Promise<
	{ ok: true; ctx: VoterContext } | { ok: false; result: AwardsActionResult }
> {
	const viewer = await getAwardsViewer();
	if (!viewer) return { ok: false, result: fail(VOTE_ERRORS.notLoggedIn) };

	const client = createServiceClient();
	if (!client) {
		console.error("Awards vote: SUPABASE_SERVICE_ROLE_KEY is not set");
		return { ok: false, result: fail(VOTE_ERRORS.saveFailed) };
	}
	if (!viewer.discordId) {
		return { ok: false, result: fail(VOTE_ERRORS.notVoter) };
	}

	const voter = await findVoter(client, viewer.discordId);
	if (!voter) return { ok: false, result: fail(VOTE_ERRORS.notVoter) };
	return { ok: true, ctx: { client, discordId: viewer.discordId, voter } };
}

export async function getAwardsUserAction(): Promise<AwardsUser | null> {
	return (await getAwardsViewer())?.user ?? null;
}

/**
 * `{}` when signed out, without a Discord ID, without a service client or not a voter.
 * A failed voter or votes lookup throws, so the UI can show its own error.
 */
export async function getMyVotesAction(): Promise<MyVotes> {
	const viewer = await getAwardsViewer();
	if (!viewer?.discordId) return {};
	const client = createServiceClient();
	if (!client) return {};
	const voter = await findVoter(client, viewer.discordId);
	if (!voter) return {};
	return getVotesFor(client, viewer.discordId);
}

export async function castVoteAction(
	categoryId: unknown,
	nomineeId: unknown,
): Promise<AwardsActionResult> {
	const category = parseId(categoryId);
	const nominee = parseId(nomineeId);
	try {
		const resolved = await resolveVoter();
		if (!resolved.ok) return resolved.result;
		const { client, discordId, voter } = resolved.ctx;

		const rule = checkVote({
			categoryId: category,
			nomineeId: nominee,
			voter,
			phase: votingPhase(new Date()),
			categories: CATEGORIES,
		});
		if (!rule.ok) return rule;

		await saveVote(client, discordId, category, nominee);
		return { ok: true };
	} catch (error) {
		console.error("Awards vote: failed to save vote", error);
		return fail(VOTE_ERRORS.saveFailed);
	}
}

export async function clearVoteAction(
	categoryId: unknown,
): Promise<AwardsActionResult> {
	const category = parseId(categoryId);
	try {
		const resolved = await resolveVoter();
		if (!resolved.ok) return resolved.result;
		const { client, discordId, voter } = resolved.ctx;

		const rule = checkClear({
			categoryId: category,
			voter,
			phase: votingPhase(new Date()),
			categories: CATEGORIES,
		});
		if (!rule.ok) return rule;

		await deleteVote(client, discordId, category);
		return { ok: true };
	} catch (error) {
		console.error("Awards vote: failed to clear vote", error);
		return fail(VOTE_ERRORS.saveFailed);
	}
}
