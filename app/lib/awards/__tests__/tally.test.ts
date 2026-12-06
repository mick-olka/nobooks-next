import { describe, expect, it } from "vitest";
import { tallyVotes } from "@/app/lib/awards/tally";
import type { Category } from "@/features/awards/types";

const categories: Category[] = [
	{
		id: "a",
		group: "buildings",
		title: "A",
		icon: "🏰",
		status: "open",
		nominees: [
			{ id: "a1", name: "Beta" },
			{ id: "a2", name: "Alpha" },
			{ id: "a3", name: "Gamma" },
		],
	},
	{
		id: "off",
		group: "buildings",
		title: "Off",
		icon: "x",
		status: "open",
		disabled: true,
		nominees: [{ id: "o1", name: "O" }],
	},
	{
		id: "empty",
		group: "players",
		title: "Empty",
		icon: "y",
		status: "upcoming",
		nominees: [],
	},
	{
		id: "b",
		group: "players",
		title: "B",
		icon: "z",
		status: "open",
		nominees: [{ id: "b1", name: "Zed" }],
	},
];

describe("tallyVotes", () => {
	it("counts, sorts and keeps zero-vote nominees", () => {
		const rows = [
			{ category_id: "a", nominee_id: "a3" },
			{ category_id: "a", nominee_id: "a3" },
			{ category_id: "a", nominee_id: "a1" },
		];
		const [a] = tallyVotes(rows, categories);
		expect(a.nominees).toEqual([
			{ id: "a3", name: "Gamma", votes: 2 },
			{ id: "a1", name: "Beta", votes: 1 },
			{ id: "a2", name: "Alpha", votes: 0 },
		]);
		expect(a.totalVotes).toBe(3);
		expect(a.title).toBe("A");
		expect(a.icon).toBe("🏰");
		expect(a.unknown).toEqual([]);
	});

	it("breaks ties by name", () => {
		const rows = [
			{ category_id: "a", nominee_id: "a1" },
			{ category_id: "a", nominee_id: "a2" },
		];
		const [a] = tallyVotes(rows, categories);
		expect(a.nominees.map((n) => n.name)).toEqual(["Alpha", "Beta", "Gamma"]);
	});

	it("reports unknown nominee ids and counts them in the total", () => {
		const rows = [
			{ category_id: "a", nominee_id: "gone" },
			{ category_id: "a", nominee_id: "gone" },
			{ category_id: "a", nominee_id: "a1" },
		];
		const [a] = tallyVotes(rows, categories);
		expect(a.unknown).toEqual([{ nomineeId: "gone", votes: 2 }]);
		expect(a.totalVotes).toBe(3);
	});

	it("excludes disabled and empty categories, keeps order", () => {
		expect(tallyVotes([], categories).map((c) => c.id)).toEqual(["a", "b"]);
	});

	it("ignores rows for unknown categories", () => {
		const rows = [
			{ category_id: "nope", nominee_id: "a1" },
			{ category_id: "off", nominee_id: "o1" },
		];
		const result = tallyVotes(rows, categories);
		expect(result.map((c) => c.totalVotes)).toEqual([0, 0]);
	});
});
