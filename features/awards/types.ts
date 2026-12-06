export type CategoryGroup = "buildings" | "players";

/**
 * upcoming – nominees not announced yet (card shows an empty state)
 * open     – nominees listed, voting allowed
 * closed   – voting finished, votes are read-only
 */
export type CategoryStatus = "upcoming" | "open" | "closed";

/**
 * What the page shows for a category right now: its CategoryStatus, or "soon" while the
 * category is `open` in data/shortlist.json but the voting window hasn't started yet.
 */
export type DisplayStatus = CategoryStatus | "soon";

/** Where `now` falls relative to the voting window in data/shortlist.json. */
export type VotingPhase = "before" | "open" | "after";

export interface Nominee {
	id: string;
	/** Building name, or player nickname for player categories */
	name: string;
	/** Builders / players behind it (nicknames) */
	authors?: string[];
	description?: string;
	/** Screenshot URL. For players, a Minecraft head is used when omitted. */
	image?: string;
	/** Multiple screenshot URLs; the first is shown as the main photo and the rest as small thumbnails. */
	images?: string[];
	/** Video URLs (.mp4). When set, the card shows only the video(s), not photos. */
	videos?: string[];
	/** In-game coordinates, e.g. "120 / 64 / -340" */
	coords?: string;
	/** Season stats for player nominees: hours played, blocks mined, blocks placed. */
	stats?: NomineeStats;
}

export interface NomineeStats {
	hours?: number;
	mined?: number;
	placed?: number;
}

export interface Category {
	id: string;
	group: CategoryGroup;
	title: string;
	hint?: string;
	icon: string;
	status: CategoryStatus;
	nominees: Nominee[];
	/** Set to true to remove the category from the page entirely (e.g. not enough nominees). */
	disabled?: boolean;
}

export interface AwardsUser {
	/** Discord user ID. The server checks it against the Supabase table awards_voters. */
	id: string;
	name: string;
	/** Minecraft nickname, supplied by the server from awards_voters (fallback: `name`). */
	minecraftName?: string;
	avatarUrl?: string;
}

/** categoryId -> nomineeId */
export type MyVotes = Record<string, string>;
