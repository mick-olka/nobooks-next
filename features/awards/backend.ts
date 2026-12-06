/**
 * The UI talks to the server only through this file (`AwardsBackend`).
 * The implementation calls the Server Actions in `app/actions/awards.ts`
 * and `app/login/actions.ts`.
 */
import {
	castVoteAction,
	clearVoteAction,
	getAwardsUserAction,
	getMyVotesAction,
} from "@/app/actions/awards";
import { signInWithDiscordTo } from "@/app/login/actions";
import type { AwardsUser, MyVotes } from "./types";

export interface AwardsBackend {
	/** Logged-in player, or null. */
	getCurrentUser(): Promise<AwardsUser | null>;

	/** Start login. Real site: go to the existing Discord login and come back. */
	requestLogin(): void;

	/** Current user's votes: { categoryId: nomineeId }. Empty object if none. */
	getMyVotes(): Promise<MyVotes>;

	/**
	 * Cast or change the vote in one category (one vote per category).
	 * Must be enforced server-side too. Throw to show an error in the UI.
	 */
	castVote(categoryId: string, nomineeId: string): Promise<void>;

	/** Remove the vote in a category. */
	clearVote(categoryId: string): Promise<void>;
}

export const backend: AwardsBackend = {
	getCurrentUser() {
		return getAwardsUserAction();
	},
	requestLogin() {
		void signInWithDiscordTo("/awards")
			.then((url) => {
				window.location.href = url ?? "/login";
			})
			.catch(() => {
				window.location.href = "/login";
			});
	},
	getMyVotes() {
		return getMyVotesAction();
	},
	async castVote(categoryId, nomineeId) {
		const result = await castVoteAction(categoryId, nomineeId);
		if (!result.ok) throw new Error(result.error);
	},
	async clearVote(categoryId) {
		const result = await clearVoteAction(categoryId);
		if (!result.ok) throw new Error(result.error);
	},
};
