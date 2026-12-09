import "server-only";

import { cache } from "react";
import { getDiscordId } from "@/app/auth/discord";
import { getUser } from "@/app/auth/helpers";
import { type PageAccess, pageAccess } from "@/app/auth/page-access";
import { canEditContent } from "@/app/auth/roles";
import { getLinkedPlayer } from "@/app/lib/data/stats";
import { type UserRole, type WikiPage, WikiPageType } from "@/app/types";

export type Viewer = {
	userId: string;
	role: UserRole;
	discordId: string | null;
};

/** Whoever is looking at the page, or null when signed out. One lookup per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
	const user = await getUser();
	if (!user) return null;
	return {
		userId: user.id,
		role: user.user_role,
		discordId: getDiscordId(user),
	};
});

/** The viewer's Minecraft nickname, from the game API's Discord link. */
export const getViewerPlayerName = cache(async (): Promise<string | null> => {
	const viewer = await getViewer();
	if (!viewer) return null;
	if (!viewer.discordId) return null;
	return (await getLinkedPlayer(viewer.discordId))?.name ?? null;
});

/**
 * What the viewer may do with this page. Only asks the game API for the
 * nickname when it could matter: a non-admin on a settlement that has owners.
 */
export async function getPageAccess(
	page: Pick<WikiPage, "type" | "editors">,
): Promise<PageAccess> {
	const viewer = await getViewer();
	if (!viewer) return null;
	if (canEditContent(viewer.role)) return "full";
	if (page.type !== WikiPageType.REGION || !page.editors?.length) return null;
	return pageAccess(page, viewer.role, await getViewerPlayerName());
}
