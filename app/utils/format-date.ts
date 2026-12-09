/** "5 грудня 2026" (no leading zero, no trailing "р."). */
export const formatNewsDate = (iso: string) =>
	new Date(iso)
		.toLocaleDateString("uk-UA", {
			day: "numeric",
			month: "long",
			year: "numeric",
		})
		.replace(/\s*р\.$/, "");
