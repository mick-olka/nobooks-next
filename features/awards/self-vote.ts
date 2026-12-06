import type { AwardsUser, Category, Nominee } from "./types";

function normalize(value: string | undefined): string | null {
	const trimmed = value?.trim().toLowerCase();
	return trimmed ? trimmed : null;
}

/**
 * Resolves the lowercase Minecraft nickname(s) for a logged-in user:
 * 1. `user.minecraftName` if provided (the server supplies it from the voter list)
 * 2. Fallback to `user.name` when it is not set (e.g. sites where `name` is the MC nickname)
 */
export function resolvePlayerNames(
	user: AwardsUser | null | undefined,
): Set<string> {
	const names = new Set<string>();
	if (!user) return names;

	const explicit = normalize(user.minecraftName);
	if (explicit) names.add(explicit);

	if (names.size === 0) {
		const fallback = normalize(user.name);
		if (fallback) names.add(fallback);
	}

	return names;
}

/**
 * Returns true if the nominee belongs to the logged-in player:
 * - For building categories: player's Minecraft name is in `nominee.authors`
 * - For player categories: player's Minecraft name matches `nominee.name` or `nominee.authors`
 */
export function isSelfNominee(
	category: Pick<Category, "group">,
	nominee: Pick<Nominee, "name" | "authors">,
	user: AwardsUser | null | undefined,
): boolean {
	const playerNames = resolvePlayerNames(user);
	if (playerNames.size === 0) return false;

	if (
		nominee.authors?.some((a) => {
			const n = normalize(a);
			return n !== null && playerNames.has(n);
		})
	) {
		return true;
	}

	if (category.group === "players") {
		const nomineeName = normalize(nominee.name);
		if (nomineeName !== null && playerNames.has(nomineeName)) return true;
	}

	return false;
}
