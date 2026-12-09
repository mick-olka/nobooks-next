import "server-only";
import { unstable_cache } from "next/cache";
import {
	parseSeasonSetting,
	resolveSeason,
	type Season,
	type SeasonSetting,
} from "@/app/lib/season";
import { createPublicClient } from "@/app/lib/supabase/public";

export const SITE_SETTINGS_TAG = "site-settings";

function envFallbackSetting(): SeasonSetting {
	return parseSeasonSetting(process.env.SITE_SEASON) ?? "auto";
}

const fetchCachedSeasonSetting = unstable_cache(
	async (): Promise<SeasonSetting> => {
		try {
			const supabase = createPublicClient();
			// Cast via unknown because site_settings is added by migration 0005
			const { data, error } = await (
				supabase as unknown as {
					from: (table: string) => {
						select: (cols: string) => {
							eq: (
								col: string,
								val: string,
							) => {
								maybeSingle: () => Promise<{
									data: { value: string } | null;
									error: unknown;
								}>;
							};
						};
					};
				}
			)
				.from("site_settings")
				.select("value")
				.eq("key", "season")
				.maybeSingle();

			if (!error && data?.value) {
				return parseSeasonSetting(data.value) ?? envFallbackSetting();
			}
		} catch {
			// Fall back gracefully if the table is not yet created
		}
		return envFallbackSetting();
	},
	["site-season-setting"],
	{ revalidate: 300, tags: [SITE_SETTINGS_TAG] },
);

export async function getSiteSeasonSetting(): Promise<SeasonSetting> {
	return fetchCachedSeasonSetting();
}

export async function getActiveSeason(): Promise<Season> {
	const setting = await getSiteSeasonSetting();
	return resolveSeason(setting);
}
