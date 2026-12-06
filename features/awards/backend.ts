/**
 * The UI talks to the server only through this file (`AwardsBackend`).
 * The real implementation calls the Server Actions in `app/actions/awards.ts`.
 */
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

const NOT_CONNECTED = "Голосування ще не підключене";

export const backend: AwardsBackend = {
	async getCurrentUser() {
		return null;
	},
	requestLogin() {},
	async getMyVotes() {
		return {};
	},
	async castVote() {
		throw new Error(NOT_CONNECTED);
	},
	async clearVote() {
		throw new Error(NOT_CONNECTED);
	},
};
