import { canEditContent } from "@/app/auth/roles";
import { type UserRole, type WikiPage, WikiPageType } from "@/app/types";

/**
 * "full": admins and moderators, any page, every field.
 * "owner": a settlement's own editor, title and content of that page only.
 */
export type PageAccess = "full" | "owner" | null;

type PageForAccess = Pick<WikiPage, "type" | "editors">;

/** "Shurachmur, enwoody" or one per line → ["Shurachmur", "enwoody"], duplicates dropped. */
export function parseEditorList(text: string): string[] {
	const seen = new Set<string>();
	const names: string[] = [];
	for (const part of text.split(/[,\n]/)) {
		const name = part.trim();
		if (!name || seen.has(name.toLowerCase())) continue;
		seen.add(name.toLowerCase());
		names.push(name);
	}
	return names;
}

/** Whether this player is on the page's editor list. Only settlements have owners. */
export function isPageEditor(
	page: PageForAccess,
	playerName: string | null,
): boolean {
	if (page.type !== WikiPageType.REGION || !playerName) return false;
	const key = playerName.toLowerCase();
	return (page.editors ?? []).some((name) => name.toLowerCase() === key);
}

export function pageAccess(
	page: PageForAccess,
	role: UserRole | null,
	playerName: string | null,
): PageAccess {
	if (role && canEditContent(role)) return "full";
	return isPageEditor(page, playerName) ? "owner" : null;
}
