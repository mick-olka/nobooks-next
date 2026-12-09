"use server";

import Link from "next/link";
import { CollapsibleText, SafeMarkdown } from "@/app/components/ui";
import { getCachedWikiPages } from "@/app/lib/data/wiki-cache";
import { WikiPageType } from "@/app/types";
import { formatNewsDate } from "@/app/utils/format-date";
import { syncTelegramNewsHourly } from "@/app/utils/services";

export const NewsPane = async () => {
	await syncTelegramNewsHourly();
	let data: Awaited<ReturnType<typeof getCachedWikiPages>>;
	try {
		data = await getCachedWikiPages(WikiPageType.HISTORY);
	} catch (error) {
		// A news outage should not take the whole home page down with it.
		console.error("Error loading news:", error);
		return null;
	}

	const sortedNews = data
		?.sort(
			(a, b) =>
				new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
		)
		.slice(0, 3);

	return (
		<section className="relative z-10 mx-auto max-w-5xl px-4 py-12">
			<div className="mb-6 flex flex-wrap items-end justify-between gap-2">
				<h2 className="text-2xl sm:text-3xl">Новини</h2>
				<Link href="/history" className="link link-hover text-sm">
					Усі новини
				</Link>
			</div>
			<div className="grid items-start gap-4 lg:grid-cols-3">
				{sortedNews.map((record) => (
					<article
						key={record.created_at}
						className="rounded-box border border-base-content/5 bg-base-100 p-6"
					>
						<div className="mb-4 text-sm font-semibold text-base-content/60">
							{formatNewsDate(record.created_at)}
						</div>
						<CollapsibleText
							collapsedHeight={220}
							moreHref={`/wiki/${record.url_name}`}
						>
							<div className="markdown">
								<SafeMarkdown>{record.content}</SafeMarkdown>
							</div>
						</CollapsibleText>
					</article>
				))}
			</div>
		</section>
	);
};
