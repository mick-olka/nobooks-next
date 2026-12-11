import type { StatsData } from "@/app/types";

type Scores = Record<string, Record<string, string>>;

/** Deaths per hour from /stats/metrics/death_rate; lower is better. */
export const DEATH_RATE_STAT = "Найменше смертей за годину";

/** Stats where the smallest value takes first place. */
export const ASCENDING_STATS = new Set([DEATH_RATE_STAT]);

export const SCORES_TRANSLATE: Record<string, string> = {
	"Hours Played": "Зіграно годин",
	"Hours Since Last Death": "Остання смерть (годин тому)",
	Deaths: "Найбільше смертей",
	"Death Rate": DEATH_RATE_STAT,
	// "Blocks Placed": "Поставлено блоків (шт.)",
	"Damage Dealt": "Завдано шкоди",
	"Damage Taken": "Отримано шкоди",
	"Times Slept": "Ночей проспано",
	"Player Kills": "Вбито гравців",
	"Crafting Table Uses": "Використано крафт-стіл",
	Jumps: "Кількість стрибків",
	"Distance Fallen": "Відстань падіння (блоків)",
	"Distance Walked": "Пройдено відстань (блоків)",
	"Distance Climbed": "Відстань підйому (блоків)",
	"Distance Sprinted": "Відстань у бігу (блоків)",
	"Distance Flown": "Відстань в польоті (блоків)",
	"Distance Swum": "Відстань вплав (блоків)",
	"Distance Crouched": "Відстань крадькома (блоків)",
	"Minecart Travel Distance": "Відстань у вагонетці (блоків)",
	"Sneak Time": "Час крадькома (сек.)",
	"Note Blocks Played": "Зіграно на нотних блоках",
	"Boat Travel Distance": "Відстань на човні (блоків)",
	"Villagers Talked To": "Взаємодій з селянами",
	"Dispensers Inspected": "Взаємодій з роздавачами",
	"Brewing Stand Interactions": "Взаємодій з варильною стійкою",
	"Chests Opened": "Відкрито скринь",
	"Flowers Potted": "Посаджено квітів у горщики",
	"Records Played": "Використано платівок",
	"Animals Bred": "Розмножено тварин",
	"Trades with Villagers": "Торгівель з селянами",
	"Items Enchanted": "Зачаровано предметів",
	"Ender Chests Opened": "Відкрито ендер-скринь",
	"Horse Travel Distance": "Пройдено конем (блоків)",
	"Fish Caught": "Спіймано риби",
	"Note Blocks Tuned": "Налаштовано нотних блоків",
	"Furnaces Used": "Використано печей",
	"Droppers Inspected": "Взаємодій з роздавачами",
	"Banners Cleaned": "Очищено банерів",
	"Trapped Chests Triggered": "Відкрито скринь-пасток",
	"Cauldrons Filled": "Наповнено чанів",
	"Hoppers Inspected": "Взаємодій з воронками",
	"Cake Slices Eaten": "З'їдено шматків торту",
	"Cauldrons Used": "Використано чанів",
	"Armor Cleaned": "Очищено броні",
};

const EXTRA_TIME_KEYS = [
	"Minutes Played",
	"Days Played",
	"Seconds Played",
	"Ticks Played",
	"Times Left",
	"Days Since Last Death",
	"Seconds Since Last Death",
	"Minutes Since Last Death",
];

export function filterEligiblePlayers(
	scores: Scores,
	minHours = 8,
): Set<string> {
	const eligible = new Set<string>();
	const hours = scores["Hours Played"];
	if (hours) {
		for (const [player, raw] of Object.entries(hours)) {
			const h = Number.parseFloat(raw);
			if (!Number.isNaN(h) && h > minHours) eligible.add(player);
		}
	}
	return eligible;
}

export function pruneToEligible(scores: Scores, eligible: Set<string>): Scores {
	const filtered: Scores = {};
	for (const [stat, players] of Object.entries(scores)) {
		filtered[stat] = { ...(players ?? {}) };
	}
	for (const key of EXTRA_TIME_KEYS) delete filtered[key];
	for (const [stat, players] of Object.entries(filtered)) {
		const kept: Record<string, string> = {};
		for (const [player, value] of Object.entries(players)) {
			if (eligible.has(player)) kept[player] = value;
		}
		filtered[stat] = kept;
	}
	return filtered;
}

export function convertDistances(source: Scores, target: Scores): void {
	for (const [key, players] of Object.entries(source)) {
		if (!key.includes("Distance")) continue;
		for (const [player, value] of Object.entries(players)) {
			const d = Number.parseInt(value, 10);
			if (!Number.isNaN(d)) {
				if (!target[key]) target[key] = {};
				target[key][player] = String(Math.floor(d / 100));
			}
		}
	}
}

export function translateScoreKeys(scores: Scores): Scores {
	return Object.fromEntries(
		Object.entries(SCORES_TRANSLATE).map(([en, uk]) => [uk, scores[en]]),
	);
}

export function computeOnline(
	playerUuids: Record<string, string>,
	onlineUuids: string[],
): Record<string, boolean> {
	const online = new Set(Array.isArray(onlineUuids) ? onlineUuids : []);
	return Object.fromEntries(
		Object.entries(playerUuids).map(([name, uuid]) => [name, online.has(uuid)]),
	);
}

export function buildStatsData(
	rawScores: Scores,
	onlineUuids: string[],
	deathRate: Record<string, number> = {},
): StatsData {
	const scores: Scores = { ...rawScores };
	if (Object.keys(deathRate).length > 0) {
		scores["Death Rate"] = Object.fromEntries(
			Object.entries(deathRate).map(([player, rate]) => [player, String(rate)]),
		);
	}
	const eligible = filterEligiblePlayers(scores);
	const filtered = pruneToEligible(scores, eligible);
	// Convert from the pruned board, so players under the cut stay out of distances too.
	convertDistances(filtered, filtered);
	const translated = translateScoreKeys(filtered);
	const online = computeOnline(scores["Player UUID"] ?? {}, onlineUuids);
	const playernames = Object.keys(scores["Player Name"] ?? {});
	return { online, scoreboard: { scores: translated }, playernames };
}

export type RankedEntry = { player: string; value: string };

/**
 * Top players for one translated stat. Values may contain thousands
 * separators; anything that is not a number is skipped.
 */
export function topPlayers(
	scores: Scores,
	stat: string,
	limit = 5,
	ascending = false,
): RankedEntry[] {
	const rows = Object.entries(scores[stat] ?? {})
		.map(([player, value]) => ({
			player,
			value,
			raw: Number.parseFloat(value.replace(/,/g, "")),
		}))
		.filter((row) => !Number.isNaN(row.raw))
		.sort((a, b) => (ascending ? a.raw - b.raw : b.raw - a.raw));
	return rows.slice(0, limit).map(({ player, value }) => ({ player, value }));
}

/** "1943013" → "1 943 013"; anything that is not a plain number is left alone. */
export function formatStat(value: string): string {
	const cleaned = value.replace(/,/g, "").trim();
	if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return value;
	return Number(cleaned).toLocaleString("uk-UA", { maximumFractionDigits: 2 });
}

/** The hours board lists everyone over the 8-hour cut, so it doubles as the player list. */
export const HOURS_STAT = "Зіграно годин";

const parseStat = (value: string) => Number.parseFloat(value.replace(/,/g, ""));

/** The player's name as the scoreboard spells it, matched case-insensitively. */
export function findProfileName(scores: Scores, name: string): string | null {
	const key = name.toLowerCase();
	return (
		Object.keys(scores[HOURS_STAT] ?? {}).find(
			(player) => player.toLowerCase() === key,
		) ?? null
	);
}

export type PlayerRank = {
	stat: string;
	value: string;
	/** 1 is the highest value; ties share a place. */
	rank: number;
	of: number;
};

/** The player's place on every numeric stat they appear in. */
export function playerRanks(scores: Scores, player: string): PlayerRank[] {
	const ranks: PlayerRank[] = [];
	for (const [stat, players] of Object.entries(scores)) {
		if (!players) continue;
		const own = players[player];
		if (own === undefined) continue;
		const value = parseStat(own);
		if (Number.isNaN(value)) continue;
		const values = Object.values(players)
			.map(parseStat)
			.filter((other) => !Number.isNaN(other));
		const ascending = ASCENDING_STATS.has(stat);
		const ahead = values.filter((other) =>
			ascending ? other < value : other > value,
		);
		ranks.push({
			stat,
			value: own,
			rank: 1 + ahead.length,
			of: values.length,
		});
	}
	return ranks;
}

/**
 * Label, value and unit for showing a stat. Distances arrive in blocks
 * (a block is a metre) and read better in km.
 */
export function displayStat(
	stat: string,
	value: string,
): { label: string; value: string; unit: string } {
	if (stat.endsWith(" (блоків)")) {
		const km = Math.round(parseStat(value) / 100) / 10;
		return {
			label: stat.replace(" (блоків)", ""),
			value: formatStat(String(km)),
			unit: "км",
		};
	}
	if (stat.endsWith(" (сек.)")) {
		return {
			label: stat.replace(" (сек.)", ""),
			value: formatStat(value),
			unit: "с",
		};
	}
	return { label: stat, value: formatStat(value), unit: "" };
}
