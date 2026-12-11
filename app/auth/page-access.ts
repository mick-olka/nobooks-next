import { canEditContent } from "@/app/auth/roles";
import { type UserRole, type WikiPage, WikiPageType } from "@/app/types";

/**
 * "full": admins and moderators, any page, every field.
 * "owner": a settlement's own editor, title and content of that page only.
 */
export type PageAccess = "full" | "owner" | null;

export type EditorIdentity = {
	discordId?: string | null;
	uuid?: string | null;
};

export type ParsedEditor = {
	discordId?: string;
	uuid?: string;
	name: string;
};

type PageForAccess = Pick<WikiPage, "type" | "editors">;

const DISCORD_ID_RE = /^\d{17,20}$/;

/** Only settlement (region) pages can have player owners. */
export function canHaveOwners(type: WikiPageType): boolean {
	return type === WikiPageType.REGION;
}

export function isDiscordId(value: string): boolean {
	return DISCORD_ID_RE.test(value.trim());
}

/**
 * Parses a stored editor entry from `wiki_pages.editors`:
 * - "discord:<id>|uuid:<uuid>|<name>"
 * - "discord:<id>|<name>"
 * - "uuid:<uuid>|<name>"
 * - "<legacy name>" (display-only; never grants edit access without discordId or uuid)
 */
export function parseEditorEntry(raw: string): ParsedEditor {
	const trimmed = raw.trim();
	const parts = trimmed.split("|").map((p) => p.trim());
	let discordId: string | undefined;
	let uuid: string | undefined;
	let name = "";

	for (const part of parts) {
		if (part.startsWith("discord:")) {
			discordId = part.slice("discord:".length).trim() || undefined;
		} else if (part.startsWith("uuid:")) {
			uuid = part.slice("uuid:".length).trim().toLowerCase() || undefined;
		} else if (part) {
			name = part;
		}
	}

	return {
		...(discordId && { discordId }),
		...(uuid && { uuid }),
		name: name || discordId || uuid || trimmed,
	};
}

/** Serializes a resolved editor for storage in `wiki_pages.editors`. */
export function formatEditorEntry(entry: ParsedEditor): string {
	const parts: string[] = [];
	if (entry.discordId) parts.push(`discord:${entry.discordId}`);
	if (entry.uuid) parts.push(`uuid:${entry.uuid.toLowerCase()}`);
	if (entry.name) parts.push(entry.name);
	return parts.join("|");
}

export type VoterRow = {
	discord_id: string;
	minecraft_name: string | null;
};

/**
 * The Discord ID of the one voter with this Minecraft name, ignoring case.
 * Compares exact strings in code: a SQL LIKE would read "_" in names as a
 * wildcard and could bind another player's Discord ID. No match or more
 * than one match → undefined.
 */
export function findVoterDiscordId(
	voters: readonly VoterRow[],
	name: string,
): string | undefined {
	const key = name.trim().toLowerCase();
	const matches = voters.filter(
		(voter) => voter.minecraft_name?.trim().toLowerCase() === key,
	);
	return matches.length === 1 ? matches[0].discord_id : undefined;
}

/** Human-readable Minecraft nickname (or ID fallback) for UI display. */
export function editorDisplayName(raw: string): string {
	return parseEditorEntry(raw).name;
}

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

/**
 * Whether this viewer is on the page's editor list.
 * Matches by immutable Discord ID when bound, otherwise by Minecraft UUID —
 * never by raw nickname alone.
 */
export function isPageEditor(
	page: PageForAccess,
	identity: EditorIdentity | null,
): boolean {
	if (!canHaveOwners(page.type) || !identity) return false;
	const viewerDiscord = identity.discordId?.trim() || null;
	const viewerUuid = identity.uuid?.trim().toLowerCase() || null;
	if (!viewerDiscord && !viewerUuid) return false;

	return (page.editors ?? []).some((raw) => {
		const entry = parseEditorEntry(raw);
		if (entry.discordId) {
			return viewerDiscord !== null && entry.discordId === viewerDiscord;
		}
		if (entry.uuid) {
			return viewerUuid !== null && entry.uuid === viewerUuid;
		}
		return false;
	});
}

/**
 * Upgrades a UUID-only editor entry to also bind the viewer's immutable Discord ID
 * once verified. Returns the updated list, or null when no change is needed.
 */
export function upgradeEditorWithDiscordId(
	editors: string[] | undefined,
	identity: { discordId: string; uuid: string; name?: string | null },
): string[] | null {
	if (!editors?.length) return null;
	const targetUuid = identity.uuid.toLowerCase();
	let changed = false;
	const next = editors.map((raw) => {
		const entry = parseEditorEntry(raw);
		if (!entry.discordId && entry.uuid === targetUuid) {
			changed = true;
			return formatEditorEntry({
				discordId: identity.discordId,
				uuid: entry.uuid,
				name: identity.name || entry.name,
			});
		}
		return raw;
	});
	return changed ? next : null;
}

export function pageAccess(
	page: PageForAccess,
	role: UserRole | null,
	identity: EditorIdentity | null,
): PageAccess {
	if (role && canEditContent(role)) return "full";
	return isPageEditor(page, identity) ? "owner" : null;
}
