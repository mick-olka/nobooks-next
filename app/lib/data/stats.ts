import "server-only";

import { serverApiFetch } from "@/app/lib/data/server-api";
import { buildStatsData } from "@/app/lib/data/stats-transforms";
import type { StatsData } from "@/app/types";

const UUID_REGEX =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function findUuid(value: unknown): string | null {
	if (typeof value === "string" && UUID_REGEX.test(value)) {
		return value;
	}

	if (Array.isArray(value)) {
		for (const item of value) {
			const nestedUuid = findUuid(item);
			if (nestedUuid) return nestedUuid;
		}
		return null;
	}

	if (isRecord(value)) {
		for (const nestedValue of Object.values(value)) {
			const nestedUuid = findUuid(nestedValue);
			if (nestedUuid) return nestedUuid;
		}
	}

	return null;
}

/** Extras from /stats/metrics; the page still works without them. */
async function fetchMetric(path: string): Promise<unknown> {
	try {
		const response = await serverApiFetch(path, { revalidate: 60 });
		return response.ok ? await response.json() : null;
	} catch {
		return null;
	}
}

function readDeathRate(payload: unknown): Record<string, number> {
	if (!isRecord(payload) || !isRecord(payload["Death Rate"])) return {};
	return Object.fromEntries(
		Object.entries(payload["Death Rate"]).filter(
			(entry): entry is [string, number] => typeof entry[1] === "number",
		),
	);
}

function readTotalHours(payload: unknown): number | undefined {
	if (!isRecord(payload)) return undefined;
	const hours = payload["Total Hours"];
	return typeof hours === "number" ? hours : undefined;
}

export const getPlayerStats = async (retries = 2): Promise<StatsData> => {
	try {
		const [statsResponse, onlineResponse, deathRate, totalHours] =
			await Promise.all([
				serverApiFetch("/stats/all", { revalidate: 60 }),
				serverApiFetch("/online", { revalidate: 30 }),
				fetchMetric("/stats/metrics/death_rate").then(readDeathRate),
				fetchMetric("/stats/metrics/total_hours").then(readTotalHours),
			]);

		if (!statsResponse.ok) {
			throw new Error(
				`Failed to fetch stats: ${statsResponse.status} ${statsResponse.statusText}`,
			);
		}

		if (!onlineResponse.ok) {
			throw new Error(
				`Failed to fetch online players: ${onlineResponse.status} ${onlineResponse.statusText}`,
			);
		}

		const scores = (await statsResponse.json()) as Record<
			string,
			Record<string, string>
		>;
		const onlineUuids = (await onlineResponse.json()) as string[];

		return {
			...buildStatsData(scores, onlineUuids, deathRate),
			totalHours,
		};
	} catch (error) {
		console.error("Error fetching player stats:\n", error);

		// Retry on network errors (including TimeoutError)
		const isNetworkError =
			error instanceof TypeError ||
			error instanceof DOMException || // TimeoutError is a DOMException
			(error instanceof Error && error.name === "TimeoutError") ||
			(typeof error === "object" &&
				error !== null &&
				"code" in error &&
				(error as { code: string }).code === "UND_ERR_SOCKET");

		if (retries > 0 && isNetworkError) {
			console.log(`Retrying stats fetch... (${retries} attempts left)`);
			await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait 1 second
			return getPlayerStats(retries - 1);
		}

		// Return empty stats data as fallback
		return {
			online: {},
			scoreboard: {
				scores: {},
			},
			playernames: [],
		};
	}
};

export type LinkedPlayer = { uuid: string; name: string; hours: number };

/**
 * The Minecraft player linked to a Discord account, or null when the account
 * isn't linked yet (or the API is down).
 */
export const getLinkedPlayer = async (
	discordId: string,
): Promise<LinkedPlayer | null> => {
	try {
		const accountResponse = await serverApiFetch(`/accounts/${discordId}`);
		if (!accountResponse.ok) return null;
		const uuid = findUuid(await accountResponse.json());
		if (!uuid) return null;

		const player = await fetchPlayer(`/stats/player/uuid/${uuid}`);
		return player ? { ...player, uuid } : null;
	} catch (error) {
		console.error("Error loading the linked player:", error);
		return null;
	}
};

/** Name, hours, and optional UUID from one of the /stats/player/... endpoints. */
async function fetchPlayer(
	path: string,
): Promise<{ uuid: string | null; name: string; hours: number } | null> {
	const response = await serverApiFetch(path, { revalidate: 60 });
	if (!response.ok) return null;
	const stats = (await response.json()) as unknown;
	if (!isRecord(stats) || typeof stats["Player Name"] !== "string") {
		return null;
	}
	const hours = Number.parseFloat(String(stats["Hours Played"] ?? "0"));
	return {
		uuid: findUuid(stats),
		name: stats["Player Name"],
		hours: Number.isNaN(hours) ? 0 : hours,
	};
}

/** Resolves a Minecraft nickname to its UUID and canonical name via the game API. */
export const resolvePlayerByName = async (
	name: string,
): Promise<{ uuid: string; name: string } | null> => {
	try {
		const player = await fetchPlayer(
			`/stats/player/name/${encodeURIComponent(name)}`,
		);
		if (!player?.uuid) return null;
		return { uuid: player.uuid, name: player.name };
	} catch {
		return null;
	}
};
