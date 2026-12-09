import type { Metadata } from "next";
import { getPlayerStats } from "@/app/lib/data/stats";
import type { StatsData } from "@/app/types";
import { PageTransitionWrapper } from "../components";
import { StatsClient } from "./stats-client";

export const metadata: Metadata = {
	title: "Стіна слави",
};

// Server component to fetch initial data
export default async function StatsPage() {
	const initialData: StatsData = await getPlayerStats();

	return (
		<PageTransitionWrapper className="mx-auto max-w-7xl px-4 py-8 lg:py-12">
			<StatsClient initialData={initialData} />
		</PageTransitionWrapper>
	);
}
