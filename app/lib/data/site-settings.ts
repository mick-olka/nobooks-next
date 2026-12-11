import "server-only";
import { unstable_cache } from "next/cache";
import { env } from "@/app/lib/env";
import {
	parseSeasonSetting,
	resolveSeason,
	type Season,
	type SeasonSetting,
} from "@/app/lib/season";
import { createPublicClient } from "@/app/lib/supabase/public";

export const SITE_SETTINGS_TAG = "site-settings";

function envFallbackSetting(): SeasonSetting {
	return env.SITE_SEASON ?? "auto";
}

const fetchCachedSeasonSetting = unstable_cache(
	async (): Promise<SeasonSetting> => {
		try {
			const supabase = createPublicClient();
			const { data, error } = await supabase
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
