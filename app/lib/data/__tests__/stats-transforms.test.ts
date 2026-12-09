import { describe, expect, it } from "vitest";
import {
	buildStatsData,
	computeOnline,
	convertDistances,
	displayStat,
	filterEligiblePlayers,
	findProfileName,
	formatStat,
	playerRanks,
	topPlayers,
} from "@/app/lib/data/stats-transforms";

describe("filterEligiblePlayers", () => {
	it("keeps only players with more than 8 hours played", () => {
		const scores = { "Hours Played": { a: "9", b: "8", c: "12", d: "x" } };
		const eligible = filterEligiblePlayers(scores);
		expect([...eligible].sort()).toEqual(["a", "c"]);
	});
});

describe("convertDistances", () => {
	it("converts centimetres to metres (floored) for Distance keys", () => {
		const source = { "Distance Walked": { a: "250", b: "99" } };
		const target: Record<string, Record<string, string>> = {
			"Distance Walked": {},
		};
		convertDistances(source, target);
		expect(target["Distance Walked"]).toEqual({ a: "2", b: "0" });
	});
});

describe("computeOnline", () => {
	it("maps player names to online booleans by uuid", () => {
		const playerUuids = { a: "uuid-1", b: "uuid-2" };
		expect(computeOnline(playerUuids, ["uuid-2"])).toEqual({
			a: false,
			b: true,
		});
	});
});

describe("buildStatsData distances", () => {
	it("keeps players under 8 hours out of distance stats", () => {
		const scores = {
			"Hours Played": { Alice: "10", Bob: "1" },
			"Distance Walked": { Alice: "25000", Bob: "99900" },
		};
		const result = buildStatsData(scores, []);
		expect(result.scoreboard.scores["Пройдено відстань (блоків)"]).toEqual({
			Alice: "250",
		});
	});
});

describe("buildStatsData death rate", () => {
	it("adds the API death rate for players over 8 hours only", () => {
		const scores = {
			"Hours Played": { Alice: "10", Bob: "1" },
			"Player UUID": { Alice: "uuid-1", Bob: "uuid-2" },
		};
		const result = buildStatsData(scores, [], { Alice: 0.15, Bob: 7 });
		expect(result.scoreboard.scores["Найменше смертей за годину"]).toEqual({
			Alice: "0.15",
		});
	});
});

describe("buildStatsData", () => {
	it("produces online map, translated scoreboard, and playernames", () => {
		const scores = {
			"Hours Played": { Alice: "10" },
			"Player UUID": { Alice: "uuid-1" },
			"Player Name": { Alice: "Alice" },
			Deaths: { Alice: "3" },
		};
		const result = buildStatsData(scores, ["uuid-1"]);
		expect(result.online).toEqual({ Alice: true });
		expect(result.playernames).toEqual(["Alice"]);
		// "Deaths" translates to its Ukrainian label and Alice survives the >8h filter
		expect(result.scoreboard.scores["Найбільше смертей"]).toEqual({
			Alice: "3",
		});
	});
});

describe("topPlayers", () => {
	const scores = {
		Hours: { a: "1,200", b: "35", c: "900", d: "oops" },
	};

	it("sorts highest first, handles separators and skips non-numbers", () => {
		expect(topPlayers(scores, "Hours", 2)).toEqual([
			{ player: "a", value: "1,200" },
			{ player: "c", value: "900" },
		]);
	});

	it("can sort lowest first", () => {
		expect(topPlayers(scores, "Hours", 1, true)).toEqual([
			{ player: "b", value: "35" },
		]);
	});

	it("returns an empty list for a missing stat", () => {
		expect(topPlayers(scores, "Nope")).toEqual([]);
	});
});

describe("formatStat", () => {
	it("groups thousands", () => {
		expect(formatStat("1943013").replace(/\s/g, " ")).toBe("1 943 013");
	});

	it("handles commas and leaves text alone", () => {
		expect(formatStat("1,200").replace(/\s/g, " ")).toBe("1 200");
		expect(formatStat("n/a")).toBe("n/a");
	});
});

describe("findProfileName", () => {
	const scores = { "Зіграно годин": { ILoveMyFroggy: "249" } };

	it("matches regardless of case", () => {
		expect(findProfileName(scores, "ilovemyfroggy")).toBe("ILoveMyFroggy");
	});

	it("returns null for unknown players or an empty board", () => {
		expect(findProfileName(scores, "nobody")).toBeNull();
		expect(findProfileName({}, "ILoveMyFroggy")).toBeNull();
	});
});

describe("playerRanks", () => {
	const scores = {
		"Зіграно годин": { a: "10", b: "30", c: "30" },
		"Спіймано риби": { a: "1,200", b: "5", c: "oops" },
		"Найменше смертей за годину": { a: "0.5", b: "0.1", c: "0.1" },
		// translateScoreKeys leaves stats the API didn't send as undefined
		Відсутній: undefined,
	} as unknown as Record<string, Record<string, string>>;

	it("ranks highest first and shares places on ties", () => {
		expect(playerRanks(scores, "b").slice(0, 2)).toEqual([
			{ stat: "Зіграно годин", value: "30", rank: 1, of: 3 },
			{ stat: "Спіймано риби", value: "5", rank: 2, of: 2 },
		]);
		expect(playerRanks(scores, "a")[0].rank).toBe(3);
	});

	it("puts the lowest death rate first", () => {
		const rate = (player: string) =>
			playerRanks(scores, player).find(
				(r) => r.stat === "Найменше смертей за годину",
			)?.rank;
		expect(rate("b")).toBe(1);
		expect(rate("c")).toBe(1);
		expect(rate("a")).toBe(3);
	});

	it("leaves out stats where the player's value is not a number", () => {
		expect(playerRanks(scores, "c").map((r) => r.stat)).toEqual([
			"Зіграно годин",
			"Найменше смертей за годину",
		]);
	});
});

describe("displayStat", () => {
	it("shows distances in km", () => {
		const shown = displayStat("Пройдено відстань (блоків)", "1004309");
		expect(shown.label).toBe("Пройдено відстань");
		expect(shown.unit).toBe("км");
		expect(shown.value.replace(/\s/g, " ")).toBe("1 004,3");
	});

	it("moves seconds into the unit and leaves other stats alone", () => {
		expect(displayStat("Час крадькома (сек.)", "90")).toEqual({
			label: "Час крадькома",
			value: "90",
			unit: "с",
		});
		expect(displayStat("Спіймано риби", "12").unit).toBe("");
	});
});
