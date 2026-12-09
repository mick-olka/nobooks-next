import type { Metadata } from "next";
import { getUser } from "@/app/auth";
import { PageHeader, PageTransitionWrapper, WikiGrid } from "@/app/components";
import { getCachedWikiPages } from "@/app/lib/data/wiki-cache";
import { WikiPageType } from "@/app/types";

export const metadata: Metadata = {
	title: "Додатки",
};

export default async function FeaturesListPage() {
	const data = await getCachedWikiPages(WikiPageType.FEATURE);
	const user = await getUser();

	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<div className="mx-auto max-w-5xl">
				<PageHeader title="Додатки">
					Що є на сервері понад ваніль, і як цим користуватися.
				</PageHeader>
				<WikiGrid data={data} user={user} type={WikiPageType.FEATURE} />
			</div>
		</PageTransitionWrapper>
	);
}
