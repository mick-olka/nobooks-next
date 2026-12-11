export const SEASONS = [
	"winter",
	"spring",
	"summer",
	"autumn",
	"default",
] as const;

export const SEASON_SETTINGS = ["auto", ...SEASONS] as const;

export type Season = (typeof SEASONS)[number];
export type SeasonSetting = (typeof SEASON_SETTINGS)[number];

const VALID_SETTINGS = new Set<string>(SEASON_SETTINGS);

export function parseSeasonSetting(
	raw: string | null | undefined,
): SeasonSetting | null {
	if (!raw) return null;
	const normalized = raw.trim().toLowerCase();
	return VALID_SETTINGS.has(normalized) ? (normalized as SeasonSetting) : null;
}

/**
 * Resolves the automatic season from the current month in Kyiv.
 * Dec–Feb -> winter, Mar–May -> spring, Jun–Aug -> summer, Sep–Nov -> autumn.
 */
export function getDateSeason(date: Date = new Date()): Season {
	const month = Number(
		new Intl.DateTimeFormat("en-GB", {
			month: "numeric",
			timeZone: "Europe/Kyiv",
		}).format(date),
	);
	if (month === 12 || month === 1 || month === 2) return "winter";
	if (month >= 3 && month <= 5) return "spring";
	if (month >= 6 && month <= 8) return "summer";
	return "autumn";
}

export function resolveSeason(
	setting: SeasonSetting,
	date: Date = new Date(),
): Season {
	return setting === "auto" ? getDateSeason(date) : setting;
}
