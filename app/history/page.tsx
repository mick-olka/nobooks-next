import type { Metadata } from "next";
import { getUser } from "@/app/auth";
import { canEditContent } from "@/app/auth/roles";
import {
	AdminButtons,
	CollapsibleText,
	CreateWikiPageBtn,
	PageHeader,
	PageTransitionWrapper,
	SafeMarkdown,
} from "@/app/components";
import { getCachedWikiPages } from "@/app/lib/data/wiki-cache";
import { WikiPageType } from "@/app/types";
import { constants } from "@/app/utils";
import { formatNewsDate } from "@/app/utils/format-date";

export const metadata: Metadata = {
	title: "Новини",
};

export default async function HistoryListPage() {
	const data = await getCachedWikiPages(WikiPageType.HISTORY);
	const user = await getUser();
	const canEdit = user ? canEditContent(user.user_role) : false;

	const news = [...(data ?? [])].sort(
		(a, b) =>
			new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
	);

	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<div className="mx-auto max-w-3xl">
				{canEdit && user && (
					<CreateWikiPageBtn userId={user.id} type={WikiPageType.HISTORY} />
				)}
				<PageHeader title="Новини">
					Усе, що публікуємо в{" "}
					<a
						className="link link-accent"
						href={constants.TELEGRAM_URL}
						target="_blank"
						rel="noreferrer"
					>
						Telegram
					</a>
					, від найновішого.
				</PageHeader>
				<div className="space-y-4">
					{news.map((page) => (
						<article
							key={page.id}
							id={page.url_name}
							className="scroll-mt-24 rounded-box border border-base-content/5 bg-base-100 p-6"
						>
							<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
								<time
									dateTime={page.created_at}
									className="text-sm font-semibold text-base-content/60"
								>
									{formatNewsDate(page.created_at)}
								</time>
								{canEdit && <AdminButtons id={page.url_name} />}
							</div>
							<CollapsibleText>
								<div className="markdown">
									<SafeMarkdown>{page.content}</SafeMarkdown>
								</div>
							</CollapsibleText>
						</article>
					))}
				</div>
			</div>
		</PageTransitionWrapper>
	);
}
