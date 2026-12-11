import { NewsPane, PageTransitionWrapper } from "@/app/components";
import {
	HeroBackground,
	HeroJoin,
	HomeLeaderboard,
	HomePitch,
	HomeShowcase,
	HomeSupport,
	HomeTeam,
	ScrollHint,
} from "@/app/components/home";
import { SeasonalEdge } from "@/app/components/season";
import { getActiveSeason } from "@/app/lib/data/site-settings";
import AwardsBanner from "@/features/awards/AwardsBanner";

export default async function Home() {
	const season = await getActiveSeason();
	return (
		<PageTransitionWrapper>
			<div className="hero relative min-h-[calc(100svh-4rem)] overflow-hidden bg-neutral-950">
				<HeroBackground />
				<div className="hero-content relative z-10 w-full flex-col gap-8 py-16 text-center">
					<div className="flex flex-col items-center gap-3">
						<h1 className="text-3xl font-bold [text-shadow:0_2px_4px_rgb(0_0_0/0.8),0_0_24px_rgb(0_0_0/0.6)] sm:text-5xl">
							Вітаємо на&nbsp;сервері no&nbsp;boobs
						</h1>
						<p className="text-zinc-300 [text-shadow:0_1px_2px_rgb(0_0_0/0.95),0_0_12px_rgb(0_0_0/0.8)] sm:text-lg">
							Український ванільний+ сервер для Java і&nbsp;Bedrock.
							Безкоштовно.
						</p>
					</div>
					<HeroJoin />
					<div className="w-full max-w-md">
						<AwardsBanner />
					</div>
				</div>
				<ScrollHint target="pitch" />
				<SeasonalEdge season={season} placement="inside" />
			</div>
			<HomePitch />
			<HomeShowcase />
			<NewsPane />
			<HomeLeaderboard />
			<HomeTeam />
			<HomeSupport />
		</PageTransitionWrapper>
	);
}
