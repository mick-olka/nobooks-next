import type { Metadata } from "next";
import { getUser } from "@/app/auth";
import { PageHeader, PageTransitionWrapper, WikiGrid } from "@/app/components";
import { getCachedWikiPages } from "@/app/lib/data/wiki-cache";
import { WikiPageType } from "@/app/types";

export const metadata: Metadata = {
	title: "Поселення",
};

export default async function RegionListPage() {
	const data = await getCachedWikiPages(WikiPageType.REGION);
	const user = await getUser();

	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<div className="mx-auto max-w-5xl">
				<PageHeader title="Поселення">
					Міста й поселення сервера. Відкрий будь-яке, щоб дізнатися, де воно і
					які там правила.
				</PageHeader>
				<WikiGrid data={data} user={user} type={WikiPageType.REGION} />
			</div>
		</PageTransitionWrapper>
	);
}
