"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchStatsData } from "@/app/actions/stats";
import { PageHeader } from "@/app/components/ui/page-header";
import { formatStat } from "@/app/lib/data/stats-transforms";
import type { StatsData } from "../types";
import { HallOfFame } from "./hall-of-fame";

export function StatsClient({ initialData }: { initialData: StatsData }) {
	const [statsData, setStatsData] = useState<StatsData>(initialData);

	useEffect(() => {
		// Function to refresh the data
		async function refreshData() {
			try {
				const freshData = await fetchStatsData();
				setStatsData(freshData);
			} catch (error) {
				console.error("Error refreshing stats data:", error);
			}
		}

		// Set up interval to refresh data every minute
		const intervalId = setInterval(refreshData, 60000);

		// Clean up interval on component unmount
		return () => clearInterval(intervalId);
	}, []);

	return (
		<>
			<PageHeader title="Стіна слави">
				Рекорди гравців, які награли понад 8 годин. Оновлюється щохвилини.
				{statsData.totalHours !== undefined &&
					` Усього на сервері награно ${formatStat(String(statsData.totalHours))} год.`}{" "}
				<Link href="/players" className="link link-accent">
					Усі гравці
				</Link>
			</PageHeader>
			<HallOfFame data={statsData} />
		</>
	);
}
