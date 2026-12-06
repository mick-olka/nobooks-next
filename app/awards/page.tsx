import type { Metadata } from "next";
import AwardsPage from "@/features/awards/AwardsPage";

export const metadata: Metadata = {
	title: "Нагороди но бубс 2026",
	description: "Голосування за найкращі будівлі та гравців сервера no boobs",
};

/**
 * /awards
 *
 * INTEGRATION: if the session is available on the server, resolve it here and pass it in,
 * so the page renders logged-in on first paint:
 *
 *   const session = await auth();
 *   const user = session ? { id: session.user.id, name: session.user.name } : null;
 *   return <AwardsPage initialUser={user} />;
 *
 * Without `initialUser` the page asks `backend.getCurrentUser()` on the client.
 */
export default function Page() {
	return <AwardsPage />;
}
