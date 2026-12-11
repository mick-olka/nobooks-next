"use client";

/** Small bouncing arrow at the bottom of the hero; scrolls to the next section. */
export const ScrollHint = ({ target }: { target: string }) => (
	<a
		href={`#${target}`}
		onClick={(event) => {
			const element = document.getElementById(target);
			if (!element) return;
			event.preventDefault();
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			element.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
		}}
		className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full p-2 text-base-content/60 transition-colors hover:text-base-content"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			className="size-7 motion-safe:animate-bounce"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
			strokeWidth="2"
		>
			<title>Гортати донизу</title>
			<path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
		</svg>
	</a>
);
