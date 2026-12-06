import type { Category } from "@/features/awards/types";

export interface NomineeTally {
	id: string;
	name: string;
	votes: number;
}

export interface CategoryTally {
	id: string;
	title: string;
	icon: string;
	totalVotes: number;
	nominees: NomineeTally[];
	unknown: { nomineeId: string; votes: number }[];
}

export function tallyVotes(
	rows: { category_id: string; nominee_id: string }[],
	categories: Category[],
): CategoryTally[] {
	return categories
		.filter((c) => !c.disabled && c.nominees.length > 0)
		.map((category) => {
			const counts = new Map<string, number>();
			for (const row of rows) {
				if (row.category_id !== category.id) continue;
				counts.set(row.nominee_id, (counts.get(row.nominee_id) ?? 0) + 1);
			}

			const known = new Set(category.nominees.map((n) => n.id));
			const nominees = category.nominees
				.map((n) => ({ id: n.id, name: n.name, votes: counts.get(n.id) ?? 0 }))
				.sort(
					(a, b) => b.votes - a.votes || a.name.localeCompare(b.name, "uk"),
				);
			const unknown = [...counts]
				.filter(([nomineeId]) => !known.has(nomineeId))
				.map(([nomineeId, votes]) => ({ nomineeId, votes }));

			const totalVotes =
				nominees.reduce((sum, n) => sum + n.votes, 0) +
				unknown.reduce((sum, u) => sum + u.votes, 0);

			return {
				id: category.id,
				title: category.title,
				icon: category.icon,
				totalVotes,
				nominees,
				unknown,
			};
		});
}
