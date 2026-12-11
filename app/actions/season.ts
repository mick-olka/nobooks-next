"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/app/auth";
import { SITE_SETTINGS_TAG } from "@/app/lib/data/site-settings";
import type { ActionError } from "@/app/lib/errors";
import { SEASON_SETTINGS, type SeasonSetting } from "@/app/lib/season";
import { UserRole } from "@/app/types";
import { createClient } from "@/app/utils/supabase/server";

const seasonSchema = z.enum(SEASON_SETTINGS);

export async function setSeasonAction(
	rawSetting: SeasonSetting,
): Promise<{ setting: SeasonSetting } | ActionError> {
	const parsed = seasonSchema.safeParse(rawSetting);
	if (!parsed.success) {
		return { error: "Некоректне значення сезону" };
	}
	const setting = parsed.data;

	await requireRole(UserRole.ADMIN);
	const supabase = await createClient();
	const { error } = await supabase.from("site_settings").upsert(
		{
			key: "season",
			value: setting,
			updated_at: new Date().toISOString(),
		},
		{ onConflict: "key" },
	);

	if (error) {
		console.error("Season save failed", error);
		return { error: `Не вдалося зберегти сезон: ${error.message}` };
	}

	revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
	revalidatePath("/", "layout");
	return { setting };
}
