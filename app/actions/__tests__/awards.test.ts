import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/app/lib/awards/session", () => ({ getAwardsViewer: vi.fn() }));
vi.mock("@/app/lib/supabase/service", () => ({
	createServiceClient: vi.fn(),
}));
vi.mock("@/app/lib/data/awards", () => ({
	findVoter: vi.fn(),
	getVotesFor: vi.fn(),
	saveVote: vi.fn(),
	deleteVote: vi.fn(),
}));
vi.mock("@/features/awards/data", async () => {
	const actual = await vi.importActual<typeof import("@/features/awards/data")>(
		"@/features/awards/data",
	);
	return { ...actual, votingPhase: vi.fn(() => "open") };
});

import {
	castVoteAction,
	clearVoteAction,
	getMyVotesAction,
} from "@/app/actions/awards";
import type { AwardsViewer } from "@/app/lib/awards/session";
import { getAwardsViewer } from "@/app/lib/awards/session";
import { VOTE_ERRORS, type Voter } from "@/app/lib/awards/vote-rules";
import {
	deleteVote,
	findVoter,
	getVotesFor,
	saveVote,
} from "@/app/lib/data/awards";
import { createServiceClient } from "@/app/lib/supabase/service";
import { votingPhase } from "@/features/awards/data";

// Real open category and nominee from data/shortlist.json.
const CATEGORY = "building-of-the-year";
const NOMINEE = "sadyba-z-godynnykom";
const DISCORD_ID = "100000000000000001";

const voter: Voter = { discordId: DISCORD_ID, minecraftName: "TestVoter" };
const viewer: AwardsViewer = {
	user: { id: DISCORD_ID, name: "Test", minecraftName: "TestVoter" },
	discordId: DISCORD_ID,
	voter,
};
const client = { tag: "service-client" } as unknown as NonNullable<
	ReturnType<typeof createServiceClient>
>;

const fail = (error: string) => ({ ok: false, error });

beforeEach(() => {
	vi.clearAllMocks();
	vi.mocked(getAwardsViewer).mockResolvedValue(viewer);
	vi.mocked(createServiceClient).mockReturnValue(client);
	vi.mocked(findVoter).mockResolvedValue(voter);
	vi.mocked(saveVote).mockResolvedValue(undefined);
	vi.mocked(deleteVote).mockResolvedValue(undefined);
	vi.mocked(getVotesFor).mockResolvedValue({});
	vi.mocked(votingPhase).mockReturnValue("open");
});

describe("castVoteAction", () => {
	it("rejects a visitor who is not logged in", async () => {
		vi.mocked(getAwardsViewer).mockResolvedValue(null);
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.notLoggedIn),
		);
		expect(saveVote).not.toHaveBeenCalled();
	});

	it("fails to save when there is no service client", async () => {
		vi.mocked(createServiceClient).mockReturnValue(null);
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.saveFailed),
		);
		expect(spy).toHaveBeenCalled();
		spy.mockRestore();
		expect(saveVote).not.toHaveBeenCalled();
	});

	it("rejects a user without a Discord ID", async () => {
		vi.mocked(getAwardsViewer).mockResolvedValue({
			...viewer,
			discordId: null,
			voter: null,
		});
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.notVoter),
		);
		expect(saveVote).not.toHaveBeenCalled();
	});

	it("rejects a user who is not in awards_voters", async () => {
		vi.mocked(findVoter).mockResolvedValue(null);
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.notVoter),
		);
		expect(findVoter).toHaveBeenCalledWith(client, DISCORD_ID);
		expect(saveVote).not.toHaveBeenCalled();
	});

	it("rejects a vote before voting opens", async () => {
		vi.mocked(votingPhase).mockReturnValue("before");
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.notStarted),
		);
		expect(saveVote).not.toHaveBeenCalled();
	});

	it("saves the vote with the Discord ID from the session", async () => {
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual({ ok: true });
		expect(saveVote).toHaveBeenCalledWith(
			client,
			DISCORD_ID,
			CATEGORY,
			NOMINEE,
		);
	});

	it("returns saveFailed when saveVote throws", async () => {
		vi.mocked(saveVote).mockRejectedValue(new Error("db down"));
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});
		expect(await castVoteAction(CATEGORY, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.saveFailed),
		);
		expect(spy).toHaveBeenCalled();
		spy.mockRestore();
	});

	it("rejects a non-string category", async () => {
		expect(await castVoteAction(42, NOMINEE)).toEqual(
			fail(VOTE_ERRORS.categoryClosed),
		);
		expect(saveVote).not.toHaveBeenCalled();
	});
});

describe("clearVoteAction", () => {
	it("deletes the vote with the Discord ID from the session", async () => {
		expect(await clearVoteAction(CATEGORY)).toEqual({ ok: true });
		expect(deleteVote).toHaveBeenCalledWith(client, DISCORD_ID, CATEGORY);
	});

	it("rejects a user who is not in awards_voters", async () => {
		vi.mocked(findVoter).mockResolvedValue(null);
		expect(await clearVoteAction(CATEGORY)).toEqual(fail(VOTE_ERRORS.notVoter));
		expect(deleteVote).not.toHaveBeenCalled();
	});
});

describe("getMyVotesAction", () => {
	it("returns no votes when not logged in", async () => {
		vi.mocked(getAwardsViewer).mockResolvedValue(null);
		expect(await getMyVotesAction()).toEqual({});
		expect(getVotesFor).not.toHaveBeenCalled();
	});

	it("returns no votes for a user who is not in awards_voters", async () => {
		vi.mocked(findVoter).mockResolvedValue(null);
		expect(await getMyVotesAction()).toEqual({});
		expect(getVotesFor).not.toHaveBeenCalled();
	});

	it("rejects when the voter lookup fails", async () => {
		vi.mocked(getAwardsViewer).mockResolvedValue({ ...viewer, voter: null });
		vi.mocked(findVoter).mockRejectedValue(new Error("db down"));
		await expect(getMyVotesAction()).rejects.toThrow("db down");
		expect(getVotesFor).not.toHaveBeenCalled();
	});

	it("returns the votes of a voter", async () => {
		vi.mocked(getVotesFor).mockResolvedValue({ [CATEGORY]: NOMINEE });
		expect(await getMyVotesAction()).toEqual({ [CATEGORY]: NOMINEE });
		expect(getVotesFor).toHaveBeenCalledWith(client, DISCORD_ID);
	});
});
