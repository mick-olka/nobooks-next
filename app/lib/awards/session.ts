import "server-only";
import { getDiscordId, getUser } from "@/app/auth";
import type { Voter } from "@/app/lib/awards/vote-rules";
import { findVoter } from "@/app/lib/data/awards";
import { createServiceClient } from "@/app/lib/supabase/service";
import type { AwardsUser } from "@/features/awards/types";

export interface AwardsViewer {
	/** Sent to the client. Holds only this user's own data. */
	user: AwardsUser;
	discordId: string | null;
	/** null = not in awards_voters, or the lookup failed. */
	voter: Voter | null;
}

/** The logged-in user as the awards page sees them, or null when signed out. */
export async function getAwardsViewer(): Promise<AwardsViewer | null> {
	const user = await getUser();
	if (!user) return null;

	const discordId = getDiscordId(user);
	if (!discordId) {
		console.warn(
			"Awards: logged-in user has no Discord identity, user id:",
			user.id,
		);
	}
	let voter: Voter | null = null;
	const client = discordId ? createServiceClient() : null;
	if (discordId && client) {
		try {
			voter = await findVoter(client, discordId);
		} catch (error) {
			console.error("Failed to look up awards voter", error);
			voter = null;
		}
	}

	const avatarUrl = user.user_metadata?.avatar_url;
	return {
		user: {
			id: discordId ?? user.id,
			name: user.name ?? user.id,
			minecraftName: voter?.minecraftName ?? undefined,
			avatarUrl: typeof avatarUrl === "string" ? avatarUrl : undefined,
		},
		discordId,
		voter,
	};
}
