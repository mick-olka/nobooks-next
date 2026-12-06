import shortlist from "@/data/shortlist.json";
import type {
	Category,
	CategoryGroup,
	CategoryStatus,
	DisplayStatus,
	Nominee,
	VotingPhase,
} from "./types";

export const AWARDS_TITLE = "Нагороди но бубс 2026";

export const GROUPS: Record<
	CategoryGroup,
	{ title: string; subtitle: string }
> = {
	buildings: {
		title: "Номінації на будівлі",
		subtitle: "Найкращі споруди, міста та механізми сезону",
	},
	players: {
		title: "Номінації на гравців",
		subtitle: "Гравці, події та меми сезону",
	},
};

/**
 * Fixed list of categories (titles, icons, order). Ids are the keys used in
 * data/shortlist.json and for votes — don't rename them.
 *
 * Nominees, status and the `disabled` toggle come from data/shortlist.json — edit that file,
 * not this one. See docs/awards.md.
 */
const CATEGORY_DEFS: Omit<Category, "status" | "nominees" | "disabled">[] = [
	// ── Будівлі ──────────────────────────────────────────────
	{
		id: "building-of-the-year",
		group: "buildings",
		title: "Будівля року",
		icon: "🏆",
	},
	{ id: "best-city", group: "buildings", title: "Найкраще місто", icon: "🏙️" },
	{
		id: "best-house",
		group: "buildings",
		title: "Найкращий будинок",
		icon: "🏠",
	},
	{
		id: "technical-genius",
		group: "buildings",
		title: "Технічний геній",
		hint: "ферми, редстоун",
		icon: "⚙️",
	},
	{
		id: "best-infrastructure",
		group: "buildings",
		title: "Найкраща інфраструктура",
		hint: "дороги, залізниці, мости",
		icon: "🛤️",
	},
	{
		id: "best-landscape",
		group: "buildings",
		title: "Найкращий ландшафт",
		icon: "🌄",
	},
	{
		id: "weirdest-building",
		group: "buildings",
		title: "Найдивніша будівля",
		icon: "🌀",
	},

	// ── Гравці ───────────────────────────────────────────────
	{
		id: "player-of-the-year",
		group: "players",
		title: "Гравець року",
		icon: "👑",
	},
	{
		id: "rookie-of-the-year",
		group: "players",
		title: "Новачок року",
		icon: "🌱",
	},
	{
		id: "kindest-soul",
		group: "players",
		title: "Найдобріша душа",
		icon: "💛",
	},
	{
		id: "dumbest-death",
		group: "players",
		title: "Найтупіша смерть",
		icon: "💀",
	},
	{ id: "meme-of-the-year", group: "players", title: "Мем року", icon: "🐸" },
	{
		id: "cringe-of-the-year",
		group: "players",
		title: "Крінж року",
		icon: "🫠",
	},
];

export const CATEGORY_IDS = CATEGORY_DEFS.map((c) => c.id);

interface ShortlistEntry {
	status?: CategoryStatus;
	disabled?: boolean;
	nominees?: Nominee[];
}

const data = shortlist as {
	voting?: { opens?: string; closes?: string };
	categories: Record<string, ShortlistEntry>;
};
const entries = data.categories ?? {};

/**
 * Voting window from data/shortlist.json (`voting.opens` / `voting.closes`, ISO dates with
 * offset, e.g. "2026-12-07T00:00:00+02:00" = midnight in Kyiv). Either may be omitted.
 * The server must enforce the same window — reuse votingPhase() there.
 */
export const VOTING = {
	opens: data.voting?.opens ? new Date(data.voting.opens) : null,
	closes: data.voting?.closes ? new Date(data.voting.closes) : null,
};

export function votingPhase(now: Date = new Date()): VotingPhase {
	if (VOTING.opens && now < VOTING.opens) return "before";
	if (VOTING.closes && now > VOTING.closes) return "after";
	return "open";
}

/** `open` categories become "soon" before the window and `closed` after it. */
export function displayStatus(
	status: CategoryStatus,
	phase: VotingPhase,
): DisplayStatus {
	if (status !== "open") return status;
	if (phase === "before") return "soon";
	if (phase === "after") return "closed";
	return "open";
}

/** e.g. "7 грудня о 00:00", in Kyiv time. */
export function formatKyiv(d: Date): string {
	const tz = "Europe/Kyiv";
	const day = new Intl.DateTimeFormat("uk", {
		day: "numeric",
		month: "long",
		timeZone: tz,
	}).format(d);
	const time = new Intl.DateTimeFormat("uk", {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
		timeZone: tz,
	}).format(d);
	return `${day} о ${time}`;
}

export const CATEGORIES: Category[] = CATEGORY_DEFS.map((def) => {
	const e = entries[def.id] ?? {};
	return {
		...def,
		status: e.status ?? "upcoming",
		disabled: e.disabled ?? false,
		nominees: e.nominees ?? [],
	};
});
