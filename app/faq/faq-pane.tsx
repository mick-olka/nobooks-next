"use client";

import { useEffect } from "react";
import { SafeMarkdown } from "../components";
import type { FaqItem } from "./parse";

/**
 * Native <details> accordion. The URL hash is updated with replaceState,
 * which (unlike assigning location.hash) does not scroll the page.
 */
export const FaqPane = ({ items }: { items: FaqItem[] }) => {
	useEffect(() => {
		const id = decodeURIComponent(window.location.hash.slice(1)).trim();
		const target = id ? document.getElementById(id) : null;
		if (target instanceof HTMLDetailsElement) {
			target.open = true;
			target.scrollIntoView({ block: "start" });
		}
	}, []);

	return (
		<div className="space-y-3">
			{items.map((item) => (
				<details
					key={item.id}
					id={item.id}
					name="faq"
					className="collapse collapse-arrow scroll-mt-24 rounded-box border border-base-content/5 bg-base-100"
					onToggle={(event) => {
						if (event.currentTarget.open) {
							history.replaceState(null, "", `#${item.id}`);
						}
					}}
				>
					<summary className="collapse-title text-lg font-semibold">
						{item.question}
					</summary>
					<div className="collapse-content markdown">
						<SafeMarkdown>{item.answer}</SafeMarkdown>
					</div>
				</details>
			))}
		</div>
	);
};
