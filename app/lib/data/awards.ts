import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Voter } from "@/app/lib/awards/vote-rules";
import { AppError } from "@/app/lib/errors";
import type { Database } from "@/app/lib/types/database.types";
import type { MyVotes } from "@/features/awards/types";

export type AwardsClient = SupabaseClient<Database>;

export interface VoteRow {
	discord_id: string;
	category_id: string;
	nominee_id: string;
}

/** PostgREST returns at most this many rows per request by default. */
const PAGE_SIZE = 1000;

export async function findVoter(
	sb: AwardsClient,
	discordId: string,
): Promise<Voter | null> {
	const { data, error } = await sb
		.from("awards_voters")
		.select("discord_id, minecraft_name")
		.eq("discord_id", discordId)
		.maybeSingle();
	if (error) throw new AppError("Failed to load voter", { cause: error });
	if (!data) return null;
	return { discordId: data.discord_id, minecraftName: data.minecraft_name };
}

export async function countVoters(sb: AwardsClient): Promise<number> {
	const { count, error } = await sb
		.from("awards_voters")
		.select("discord_id", { count: "exact", head: true });
	if (error) throw new AppError("Failed to count voters", { cause: error });
	return count ?? 0;
}

export async function getVotesFor(
	sb: AwardsClient,
	discordId: string,
): Promise<MyVotes> {
	const { data, error } = await sb
		.from("awards_votes")
		.select("category_id, nominee_id")
		.eq("discord_id", discordId);
	if (error) throw new AppError("Failed to load votes", { cause: error });
	const votes: MyVotes = {};
	for (const row of data ?? []) votes[row.category_id] = row.nominee_id;
	return votes;
}

/** One vote per (discord_id, category_id): a new vote replaces the old one. */
export async function saveVote(
	sb: AwardsClient,
	discordId: string,
	categoryId: string,
	nomineeId: string,
): Promise<void> {
	const { error } = await sb.from("awards_votes").upsert(
		{
			discord_id: discordId,
			category_id: categoryId,
			nominee_id: nomineeId,
			updated_at: new Date().toISOString(),
		},
		{ onConflict: "discord_id,category_id" },
	);
	if (error) throw new AppError("Failed to save vote", { cause: error });
}

export async function deleteVote(
	sb: AwardsClient,
	discordId: string,
	categoryId: string,
): Promise<void> {
	const { error } = await sb
		.from("awards_votes")
		.delete()
		.eq("discord_id", discordId)
		.eq("category_id", categoryId);
	if (error) throw new AppError("Failed to delete vote", { cause: error });
}

/** Every vote, read in pages so the PostgREST row limit does not cut the list. */
export async function getAllVotes(sb: AwardsClient): Promise<VoteRow[]> {
	const rows: VoteRow[] = [];
	for (let from = 0; ; from += PAGE_SIZE) {
		const { data, error } = await sb
			.from("awards_votes")
			.select("discord_id, category_id, nominee_id")
			.order("discord_id")
			.order("category_id")
			.range(from, from + PAGE_SIZE - 1);
		if (error) throw new AppError("Failed to load votes", { cause: error });
		const page = data ?? [];
		rows.push(...page);
		if (page.length < PAGE_SIZE) return rows;
	}
}
