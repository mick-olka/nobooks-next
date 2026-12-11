/** "5 грудня 2026" (no leading zero, no trailing "р."). */
export const formatNewsDate = (iso: string) =>
	new Date(iso)
		.toLocaleDateString("uk-UA", {
			day: "numeric",
			month: "long",
			year: "numeric",
		})
		.replace(/\s*р\.$/, "");

/** Returns a shallow copy sorted newest-first without mutating the input array. */
export const sortNewsNewestFirst = <T extends { created_at: string }>(
	items: readonly T[] | null | undefined,
): T[] =>
	[...(items ?? [])].sort(
		(a, b) =>
			new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
	);
