import type { User } from "@supabase/supabase-js";

const DISCORD_ID = /^\d{17,20}$/;

/**
 * The Discord user ID from the user's Discord identity. Never reads user_metadata,
 * which the user can edit through supabase.auth.updateUser.
 */
export function getDiscordId(user: Pick<User, "identities">): string | null {
	const identity = user.identities?.find((i) => i.provider === "discord");
	if (!identity) return null;

	const data = identity.identity_data;
	const candidates: unknown[] = [data?.provider_id, data?.sub, identity.id];
	for (const candidate of candidates) {
		if (typeof candidate === "string" && DISCORD_ID.test(candidate)) {
			return candidate;
		}
	}
	return null;
}
