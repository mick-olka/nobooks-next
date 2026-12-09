"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ownerEditSchema, parseWikiPageInput } from "@/app/actions/wiki-schema";
import { requireRole } from "@/app/auth";
import { canEditContent } from "@/app/auth/roles";
import { getPageAccess, getViewer } from "@/app/auth/viewer";
import {
	createWikiPage,
	deleteWikiPageByUrlName,
	getWikiPageByUrlName,
	updateWikiPage,
} from "@/app/lib/data/wiki";
import { WIKI_TAG } from "@/app/lib/data/wiki-cache";
import { AppError } from "@/app/lib/errors";
import { createServiceClient } from "@/app/lib/supabase/service";
import {
	UserRole,
	type WikiPageDTO,
	type WikiPageFormData,
	WikiPageType,
} from "@/app/types";
import { createClient } from "@/app/utils/supabase/server";

export async function updateWikiPageAction(formData: WikiPageFormData) {
	const viewer = await getViewer();
	if (!viewer) redirect("/login");
	if (!canEditContent(viewer.role)) redirect("/");
	const body = parseWikiPageInput({
		title: formData.title,
		content: formData.content,
		last_modified_by: formData.userId,
		url_name: formData.url_name,
		type: formData.type,
		// Only settlements have owners; leave the column alone on other pages.
		...(formData.type === WikiPageType.REGION && {
			editors: formData.editors ?? [],
		}),
	});

	const supabase = await createClient();
	const updated = await updateWikiPage(supabase, formData.id, body);
	revalidateTag(WIKI_TAG, { expire: 0 });
	redirect(`/wiki/${updated.url_name}`);
}

/**
 * Save from a settlement owner: title and content of their own page only.
 * Access is checked again here against a fresh copy of the page, because the
 * database rules only let admins write. The write then goes through the
 * service-role client and touches nothing else.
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

	const { error } = await service
		.from("wiki_pages")
		.update({
			title,
			content,
			last_modified_by: viewer.userId,
			updated_at: new Date().toISOString(),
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
