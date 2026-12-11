import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canHaveOwners, editorDisplayName, getPageAccess } from "@/app/auth";
import {
	AdminButtons,
	PageTransitionWrapper,
	SafeMarkdown,
} from "@/app/components";
import type { getWikiPageByUrlName } from "@/app/lib/data/wiki";
import { getCachedWikiPageByUrlName } from "@/app/lib/data/wiki-cache";
import { isNotFoundError } from "@/app/lib/errors";
import { WikiPageType } from "@/app/types";
import { formatNewsDate } from "@/app/utils/format-date";

type Params = { params: Promise<{ id: string }> };

/** Where "back" goes for each kind of page. */
const PARENT: Partial<Record<WikiPageType, { href: string; label: string }>> = {
	[WikiPageType.HISTORY]: { href: "/history", label: "Усі новини" },
	[WikiPageType.REGION]: { href: "/regions", label: "Поселення" },
	[WikiPageType.FEATURE]: { href: "/features", label: "Додатки" },
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
	try {
		const data = await getCachedWikiPageByUrlName((await params).id);
		const title =
			data.type === WikiPageType.HISTORY
				? `Новина від ${formatNewsDate(data.created_at)}`
				: data.title;
		return { title };
	} catch {
		return {};
	}
}

export default async function WikiPage({ params }: Params) {
	const pageId = (await params).id;

	let data: Awaited<ReturnType<typeof getWikiPageByUrlName>>;
	try {
		data = await getCachedWikiPageByUrlName(pageId);
	} catch (err) {
		if (isNotFoundError(err)) notFound();
		throw err;
	}

	const access = await getPageAccess(data);
	const isNews = data.type === WikiPageType.HISTORY;
	const owners = canHaveOwners(data.type)
		? (data.editors ?? []).map(editorDisplayName)
		: [];
	const parent = PARENT[data.type] ?? { href: "/wiki", label: "Вікі" };

	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<article className="mx-auto max-w-3xl">
				<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
					<Link
						href={parent.href}
						className="link link-hover text-sm text-base-content/70"
					>
						← {parent.label}
					</Link>
					{access && (
						<AdminButtons id={data.url_name} canDelete={access === "full"} />
					)}
				</div>
				{isNews ? (
					<h1 className="mb-6 text-3xl sm:text-4xl">
						<time dateTime={data.created_at}>
							{formatNewsDate(data.created_at)}
						</time>
					</h1>
				) : (
					<h1 className="mb-6 text-3xl sm:text-4xl">{data.title}</h1>
				)}
				{owners.length > 0 && (
					<p className="-mt-4 mb-6 text-sm text-base-content/70">
						Сторінку {owners.length > 1 ? "ведуть" : "веде"} {owners.join(", ")}
					</p>
				)}
				<div className="rounded-box bg-base-100 p-6 sm:p-10">
					<div className="markdown editor">
						<SafeMarkdown>{data.content}</SafeMarkdown>
					</div>
				</div>
			</article>
		</PageTransitionWrapper>
	);
}
