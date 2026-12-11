import type { Metadata } from "next";
import { getDiscordId, isPageEditor, requireUser } from "@/app/auth";
import { getSiteSeasonSetting } from "@/app/lib/data/site-settings";
import { getLinkedPlayer, getPlayerStats } from "@/app/lib/data/stats";
import { getCachedWikiPages } from "@/app/lib/data/wiki-cache";
import { resolveSeason } from "@/app/lib/season";
import { logout } from "@/app/login/actions";
import { UserRole, WikiPageType } from "@/app/types";
import { KabinetView } from "./kabinet-view";

export const metadata: Metadata = {
	title: "Кабінет",
};

export default async function ProfilePage() {
	const user = await requireUser();
	const discordId = getDiscordId(user);
	const [linked, data, regions, seasonSetting] = await Promise.all([
		discordId ? getLinkedPlayer(discordId) : Promise.resolve(null),
		getPlayerStats(),
		getCachedWikiPages(WikiPageType.REGION),
		user.user_role === UserRole.ADMIN
			? getSiteSeasonSetting()
			: Promise.resolve(null),
	]);
	const ownPages =
		discordId || linked?.uuid
			? regions.filter((page) =>
					isPageEditor(page, { discordId, uuid: linked?.uuid ?? null }),
				)
			: [];
	const seasonConfig = seasonSetting
		? { setting: seasonSetting, active: resolveSeason(seasonSetting) }
		: undefined;

	const handleLogout = async () => {
		"use server";
		await logout();
	};

	return (
		<div className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
			<KabinetView
				account={{
					name: user.user_metadata?.full_name || user.name || "",
					picture: user.user_metadata?.picture,
					role: user.user_role,
				}}
				linked={linked}
				data={data}
				ownPages={ownPages}
				seasonConfig={seasonConfig}
				logout={handleLogout}
			/>
		</div>
	);
}
