"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ownerEditSchema, parseWikiPageInput } from "@/app/actions/wiki-schema";
import {
	canHaveOwners,
	formatEditorEntry,
	getPageAccess,
	getViewer,
	getViewerIdentity,
	isDiscordId,
	parseEditorEntry,
	requireRole,
	upgradeEditorWithDiscordId,
} from "@/app/auth";
import { getLinkedPlayer, resolvePlayerByName } from "@/app/lib/data/stats";
import {
	createWikiPage,
	deleteWikiPageByUrlName,
	getWikiPageByUrlName,
	updateWikiPage,
} from "@/app/lib/data/wiki";
import { WIKI_TAG } from "@/app/lib/data/wiki-cache";
import { AppError } from "@/app/lib/errors";
import { createServiceClient } from "@/app/lib/supabase/service";
import { UserRole, type WikiPageDTO, type WikiPageFormData } from "@/app/types";
import { createClient } from "@/app/utils/supabase/server";

/**
 * Resolves admin-entered editor inputs (Minecraft nicknames or Discord IDs)
 * into stored `discord:<id>|uuid:<uuid>|<name>` entries so edit access never
 * relies on mutable nicknames alone.
 */
async function resolveEditorsForSave(
	inputs: string[],
	existingEditors: string[],
): Promise<string[]> {
	if (inputs.length === 0) return [];

	const existingByName = new Map<string, ReturnType<typeof parseEditorEntry>>();
	const existingByDiscord = new Map<
		string,
		ReturnType<typeof parseEditorEntry>
	>();
	for (const raw of existingEditors) {
		const parsed = parseEditorEntry(raw);
		existingByName.set(parsed.name.toLowerCase(), parsed);
		if (parsed.discordId) existingByDiscord.set(parsed.discordId, parsed);
	}

	const service = createServiceClient();
	const resolved: string[] = [];

	for (const rawInput of inputs) {
		const value = rawInput.trim();
		if (!value) continue;

		// Already-formatted structured entry
		if (value.includes("discord:") || value.includes("uuid:")) {
			resolved.push(formatEditorEntry(parseEditorEntry(value)));
			continue;
		}

		// Direct Discord ID input
		if (isDiscordId(value)) {
			const linked = await getLinkedPlayer(value);
			const prev = existingByDiscord.get(value);
			resolved.push(
				formatEditorEntry({
					discordId: value,
					uuid: linked?.uuid ?? prev?.uuid,
					name: linked?.name ?? prev?.name ?? value,
				}),
			);
			continue;
		}

		// Minecraft nickname input: preserve existing Discord binding if present,
		// resolve current UUID via game API, and look up Discord ID in awards_voters if known.
		const prev = existingByName.get(value.toLowerCase());
		const player = await resolvePlayerByName(value);
		let discordId = prev?.discordId;

		if (!discordId && service) {
			const { data: voter } = await service
				.from("awards_voters")
				.select("discord_id")
				.ilike("minecraft_name", player?.name ?? value)
				.maybeSingle();
			if (voter?.discord_id) discordId = voter.discord_id;
		}

		const uuid = player?.uuid ?? prev?.uuid;
		if (!discordId && !uuid) {
			throw new AppError(
				`Гравця «${value}» не знайдено в API сервера. Перевір нік або вкажи Discord ID.`,
			);
		}

		resolved.push(
			formatEditorEntry({
				discordId,
				uuid,
				name: player?.name ?? prev?.name ?? value,
			}),
		);
	}

	return resolved;
}

export async function updateWikiPageAction(formData: WikiPageFormData) {
	const user = await requireRole(UserRole.ADMIN, UserRole.MODERATOR);
	const supabase = await createClient();

	let resolvedEditors: string[] | undefined;
	if (user.user_role === UserRole.ADMIN && canHaveOwners(formData.type)) {
		const { data: current } = await supabase
			.from("wiki_pages")
			.select("editors")
			.eq("id", formData.id)
			.maybeSingle();
		resolvedEditors = await resolveEditorsForSave(
			formData.editors ?? [],
			current?.editors ?? [],
		);
	}

	const body = parseWikiPageInput({
		title: formData.title,
		content: formData.content,
		last_modified_by: user.id,
		url_name: formData.url_name,
		type: formData.type,
		...(resolvedEditors !== undefined && { editors: resolvedEditors }),
	});

	const updated = await updateWikiPage(supabase, formData.id, body);
	revalidateTag(WIKI_TAG, { expire: 0 });
	redirect(`/wiki/${updated.url_name}`);
}

/**
 * Save from a settlement owner: title and content of their own page only.
 * Access is checked again here against a fresh copy of the page, because the
 * database rules only let admins write. The write then goes through the
 * service-role client and touches nothing else (except binding the owner's
 * immutable Discord ID if their entry only had a UUID).
 */
export async function updateOwnPageAction(input: {
	url_name: string;
	title: string;
	content: string;
}) {
	const viewer = await getViewer();
	if (!viewer) redirect("/login");
	const { url_name, title, content } = ownerEditSchema.parse(input);

	const service = createServiceClient();
	if (!service) throw new AppError("SUPABASE_SERVICE_ROLE_KEY is not set");
	const page = await getWikiPageByUrlName(service, url_name);
	if (!(await getPageAccess(page))) redirect("/");

	const identity = await getViewerIdentity();
	const upgradedEditors =
		identity?.discordId && identity.uuid
			? upgradeEditorWithDiscordId(page.editors, {
					discordId: identity.discordId,
					uuid: identity.uuid,
					name: identity.name,
				})
			: null;

	const { error } = await service
		.from("wiki_pages")
		.update({
			title,
			content,
			last_modified_by: viewer.userId,
			updated_at: new Date().toISOString(),
			...(upgradedEditors && { editors: upgradedEditors }),
		})
		.eq("id", page.id);
	if (error) throw new AppError("Failed to save the page", { cause: error });

	revalidateTag(WIKI_TAG, { expire: 0 });
	redirect(`/wiki/${page.url_name}`);
}

export async function createWikiPageAction(formData: WikiPageDTO) {
	await requireRole(UserRole.ADMIN, UserRole.MODERATOR);
	const body = parseWikiPageInput(formData);
	const supabase = await createClient();
	const created = await createWikiPage(supabase, body);
	revalidateTag(WIKI_TAG, { expire: 0 });
	return created;
}

export async function deleteWikiPageAction(url_name: string) {
	await requireRole(UserRole.ADMIN, UserRole.MODERATOR);
	const supabase = await createClient();
	try {
		const parsedUrlName = z.string().min(1).parse(url_name);
		await deleteWikiPageByUrlName(supabase, parsedUrlName);
		revalidateTag(WIKI_TAG, { expire: 0 });
		return null;
	} catch (error) {
		return error;
	}
}
