import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { LinkedPlayer } from "@/app/lib/data/stats";
import {
	findProfileName,
	formatStat,
	HOURS_STAT,
} from "@/app/lib/data/stats-transforms";
import type { Season, SeasonSetting } from "@/app/lib/season";
import { PlayerProfile } from "@/app/players/player-profile";
import type { StatsData, WikiPage } from "@/app/types";
import { SeasonControl } from "./season-control";

const ROLE_LABEL: Record<string, string> = {
	admin: "адмін",
	moderator: "модератор",
};

export type KabinetAccount = {
	name: string;
	picture?: string;
	role?: string;
};

type Props = {
	account: KabinetAccount;
	linked: LinkedPlayer | null;
	data: StatsData;
	/** Settlement pages this player may edit. */
	ownPages?: Pick<WikiPage, "url_name" | "title">[];
	/** Admin-only seasonal theme control. */
	seasonConfig?: { setting: SeasonSetting; active: Season };
	/** Leave out to show a disabled "Вийти" (the test page has nobody to sign out). */
	logout?: () => Promise<void>;
};

const Notice = ({ children }: { children: ReactNode }) => (
	<div className="rounded-box border border-base-content/5 bg-base-100 p-6 leading-relaxed">
		{children}
	</div>
);

/** Everything below the site header on /profile, so the dev test page can render it too. */
export const KabinetView = ({
	account,
	linked,
	data,
	ownPages = [],
	seasonConfig,
	logout,
}: Props) => {
	const scores = data.scoreboard.scores;
	const statsDown = Object.keys(scores[HOURS_STAT] ?? {}).length === 0;
	const profileName = linked ? findProfileName(scores, linked.name) : null;
	const role = account.role ? ROLE_LABEL[account.role] : undefined;

	let body: ReactNode;
	if (!linked) {
		body = (
			<Notice>
				<p className="mb-4">
					Твій Discord ще не прив'язаний до акаунта в грі. Як це зробити,
					розписано в третьому кроці на сторінці «Почати грати».
				</p>
				<Link href="/start" className="btn btn-accent btn-sm">
					Почати грати
				</Link>
			</Notice>
		);
	} else if (profileName) {
		body = (
			<>
				<PlayerProfile name={profileName} data={data} titleAs="h2" />
				<p className="mt-6 text-sm text-base-content/60">
					Цю сторінку бачать усі:{" "}
					<Link
						href={`/players/${encodeURIComponent(profileName)}`}
						className="link link-accent"
					>
						/players/{profileName}
					</Link>
				</p>
			</>
		);
	} else if (statsDown) {
		body = (
			<Notice>
				Ти граєш як <span className="font-semibold">{linked.name}</span>.
				Статистика зараз недоступна, спробуй трохи пізніше.
			</Notice>
		);
	} else {
		body = (
			<Notice>
				Ти граєш як <span className="font-semibold">{linked.name}</span>, у грі{" "}
				{formatStat(String(Math.floor(linked.hours)))} год. Профіль із місцями в
				рейтингах з'явиться, коли награєш 8 годин.
			</Notice>
		);
	}

	return (
		<>
			<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
				<h1 className="text-3xl sm:text-4xl">Кабінет</h1>
				<div className="flex items-center gap-3">
					{account.picture && (
						<Image
							src={account.picture}
							alt=""
							width={32}
							height={32}
							className="h-8 w-8 rounded-full"
						/>
					)}
					<span className="text-sm text-base-content/70">{account.name}</span>
					{role && <span className="badge badge-accent badge-sm">{role}</span>}
					{logout ? (
						<form action={logout}>
							<button className="btn btn-ghost btn-sm" type="submit">
								Вийти
							</button>
						</form>
					) : (
						<button className="btn btn-ghost btn-sm" type="button" disabled>
							Вийти
						</button>
					)}
				</div>
			</div>
			{account.role === "admin" && seasonConfig && (
				<SeasonControl
					initialSetting={seasonConfig.setting}
					activeSeason={seasonConfig.active}
				/>
			)}
			{ownPages.length > 0 && (
				<section className="mb-8">
					<h2 className="mb-3 text-xl">Твої поселення</h2>
					<ul className="flex flex-col gap-2">
						{ownPages.map((page) => (
							<li
								key={page.url_name}
								className="flex flex-wrap items-center justify-between gap-2 rounded-box bg-base-100 px-4 py-3"
							>
								<Link
									href={`/wiki/${page.url_name}`}
									className="link link-hover"
								>
									{page.title}
								</Link>
								<Link
									href={`/wiki/${page.url_name}/edit`}
									className="btn btn-xs btn-outline"
								>
									Редагувати
								</Link>
							</li>
						))}
					</ul>
				</section>
			)}
			{body}
		</>
	);
};
