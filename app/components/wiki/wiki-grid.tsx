import Link from "next/link";
import { canEditContent } from "@/app/auth/roles";
import type { UserAccount, WikiPage, WikiPageType } from "@/app/types";
import { CreateWikiPageBtn } from "./create-page-btn";

type Props = {
	user: UserAccount | null;
	data: WikiPage[];
	type: WikiPageType;
};

export const WikiGrid = ({ data, user, type }: Props) => {
	const canEdit = user ? canEditContent(user.user_role) : false;
	return (
		<>
			{canEdit && user && <CreateWikiPageBtn userId={user.id} type={type} />}
			<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{data?.map((page) => (
					<li key={page.id}>
						<Link
							href={`/wiki/${page.url_name}`}
							className="group flex h-full items-center justify-between gap-4 rounded-box border border-base-content/5 bg-base-100 p-6 transition-colors hover:border-accent/40"
						>
							<span className="line-clamp-2 text-lg font-semibold transition-colors group-hover:text-accent">
								{page.title}
							</span>
							<span
								aria-hidden="true"
								className="shrink-0 text-base-content/40 transition-colors group-hover:text-accent"
							>
								→
							</span>
						</Link>
					</li>
				))}
			</ul>
		</>
	);
};
