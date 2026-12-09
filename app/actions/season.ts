"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/app/auth";
import { SITE_SETTINGS_TAG } from "@/app/lib/data/site-settings";
import { AppError } from "@/app/lib/errors";
import type { SeasonSetting } from "@/app/lib/season";
import { UserRole } from "@/app/types";
import { createClient } from "@/app/utils/supabase/server";

const seasonSchema = z.enum([
	"auto",
	"winter",
	"spring",
	"summer",
	"autumn",
	"default",
]);

export async function setSeasonAction(
	rawSetting: SeasonSetting,
): Promise<{ setting: SeasonSetting }> {
	const parsed = seasonSchema.safeParse(rawSetting);
	if (!parsed.success) {
		throw new AppError("Некоректне значення сезону");
	}
	const setting = parsed.data;

	await requireRole(UserRole.ADMIN);
	const supabase = await createClient();
	const { error } = await (
		supabase as unknown as {
			from: (table: string) => {
				upsert: (
					row: { key: string; value: string; updated_at: string },
					opts: { onConflict: string },
				) => Promise<{ error: { message: string } | null }>;
			};
		}
	)
		.from("site_settings")
		.upsert(
			{
				key: "season",
				value: setting,
				updated_at: new Date().toISOString(),
			},
			{ onConflict: "key" },
		);

	if (error) {
		throw new AppError(`Не вдалося зберегти сезон: ${error.message}`);
	}

	revalidateTag(SITE_SETTINGS_TAG, { expire: 0 });
	revalidatePath("/", "layout");
	return { setting };
}
