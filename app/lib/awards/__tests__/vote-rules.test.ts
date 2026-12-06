import { describe, expect, it } from "vitest";
import {
	checkClear,
	checkVote,
	VOTE_ERRORS,
} from "@/app/lib/awards/vote-rules";
import type { Category } from "@/features/awards/types";

const categories: Category[] = [
	{
		id: "b-open",
		group: "buildings",
		title: "Buildings",
		icon: "B",
		status: "open",
		nominees: [
			{ id: "b1", name: "Castle", authors: ["Steve", "Alex"] },
			{ id: "b2", name: "Tower", authors: ["Bob"] },
		],
	},
	{
		id: "p-open",
		group: "players",
		title: "Players",
		icon: "P",
		status: "open",
		nominees: [
			{ id: "p1", name: "Steve" },
			{ id: "p2", name: "Zed" },
		],
	},
	{
		id: "c-upcoming",
		group: "buildings",
		title: "Upcoming",
		icon: "U",
		status: "upcoming",
		nominees: [{ id: "u1", name: "X" }],
	},
	{
		id: "c-closed",
		group: "buildings",
		title: "Closed",
		icon: "C",
		status: "closed",
		nominees: [{ id: "x1", name: "Y" }],
	},
	{
		id: "c-disabled",
		group: "buildings",
		title: "Disabled",
		icon: "D",
		status: "open",
		disabled: true,
		nominees: [{ id: "d1", name: "Z" }],
	},
];

const voter = { discordId: "123456789012345678", minecraftName: "Notch" };

describe("checkVote", () => {
	const base = {
		categoryId: "b-open",
		nomineeId: "b2",
		voter,
		phase: "open" as const,
		categories,
	};

	it("accepts a valid vote", () => {
		expect(checkVote(base)).toEqual({ ok: true });
	});

	it("rejects a non-voter", () => {
		expect(checkVote({ ...base, voter: null })).toEqual({
			ok: false,
			error: VOTE_ERRORS.notVoter,
		});
	});

	it("rejects before and after the voting window", () => {
		expect(checkVote({ ...base, phase: "before" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.notStarted,
		});
		expect(checkVote({ ...base, phase: "after" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.ended,
		});
	});

	it("rejects unknown, upcoming, closed and disabled categories", () => {
		for (const categoryId of ["nope", "c-upcoming", "c-closed", "c-disabled"]) {
			expect(checkVote({ ...base, categoryId, nomineeId: "u1" })).toEqual({
				ok: false,
				error: VOTE_ERRORS.categoryClosed,
			});
		}
	});

	it("rejects a nominee from a different category", () => {
		expect(checkVote({ ...base, nomineeId: "p2" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.unknownNominee,
		});
	});

	it("rejects self votes case-insensitively", () => {
		const steve = { discordId: "1", minecraftName: "steve" };
		expect(checkVote({ ...base, voter: steve, nomineeId: "b1" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.selfVote,
		});
		expect(
			checkVote({
				...base,
				voter: steve,
				categoryId: "p-open",
				nomineeId: "p1",
			}),
		).toEqual({ ok: false, error: VOTE_ERRORS.selfVote });
	});

	it("never treats a voter without a Minecraft name as a self vote", () => {
		expect(
			checkVote({
				...base,
				voter: { discordId: "1", minecraftName: null },
				categoryId: "p-open",
				nomineeId: "p1",
			}),
		).toEqual({ ok: true });
	});

	it("checks the voter before the phase", () => {
		expect(checkVote({ ...base, voter: null, phase: "before" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.notVoter,
		});
	});
});

describe("checkClear", () => {
	const base = {
		categoryId: "b-open",
		voter,
		phase: "open" as const,
		categories,
	};

	it("accepts when open", () => {
		expect(checkClear(base)).toEqual({ ok: true });
	});

	it("rejects with the shared errors", () => {
		expect(checkClear({ ...base, voter: null })).toEqual({
			ok: false,
			error: VOTE_ERRORS.notVoter,
		});
		expect(checkClear({ ...base, phase: "before" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.notStarted,
		});
		expect(checkClear({ ...base, phase: "after" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.ended,
		});
		expect(checkClear({ ...base, categoryId: "c-closed" })).toEqual({
			ok: false,
			error: VOTE_ERRORS.categoryClosed,
		});
	});
});
