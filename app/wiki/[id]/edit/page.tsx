import { notFound, redirect } from "next/navigation";
import { updateOwnPageAction, updateWikiPageAction } from "@/app/actions/wiki";
import { getPageAccess, getViewer } from "@/app/auth/viewer";
import { OwnerPageForm, WikiPageForm } from "@/app/components";
import { getWikiPageByUrlName } from "@/app/lib/data/wiki";
import { isNotFoundError } from "@/app/lib/errors";
import type { WikiPage } from "@/app/types";
import { createClient } from "@/app/utils/supabase/server";

export default async function WikiEditPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const urlName = (await params).id;
	if (!(await getViewer())) redirect("/login");

	let data: WikiPage;
	try {
		data = await getWikiPageByUrlName(await createClient(), urlName);
	} catch (err) {
		if (isNotFoundError(err)) notFound();
		throw err;
	}

	const access = await getPageAccess(data);
	if (!access) redirect("/");

	return (
		<div className="p-8">
			{access === "full" ? (
				<WikiPageForm
					pageData={data}
					handleSubmitAction={updateWikiPageAction}
				/>
			) : (
				<OwnerPageForm
					pageData={data}
					handleSubmitAction={updateOwnPageAction}
				/>
			)}
		</div>
	);
}
