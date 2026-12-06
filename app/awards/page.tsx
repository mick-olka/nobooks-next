import type { Metadata } from "next";
import { getAwardsViewer } from "@/app/lib/awards/session";
import AwardsPage from "@/features/awards/AwardsPage";

export const metadata: Metadata = {
	title: "Нагороди но бубс 2026",
	description: "Голосування за найкращі будівлі та гравців сервера no boobs",
};

/** /awards. The session is resolved on the server, so the first paint is already logged in. */
export default async function Page() {
	const viewer = await getAwardsViewer();
	return <AwardsPage initialUser={viewer?.user ?? null} />;
}
