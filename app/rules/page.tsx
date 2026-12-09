import type { Metadata } from "next";
import { PageTransitionWrapper } from "@/app/components";

import { rulesData } from "./data";

export const metadata: Metadata = {
	title: "Правила",
};

const RULE_NUMBER = /^(\d+(?:\.\d+)*)\s+([\s\S]*)$/;

/** Splits "2.3 Text" into its number and text so each rule can get its own anchor. */
function parseRule(rule: string) {
	const match = rule.match(RULE_NUMBER);
	if (!match) return { number: null, text: rule };
	return { number: match[1], text: match[2] };
}

const anchorFor = (number: string) => `rule-${number.replaceAll(".", "-")}`;

export default function RulesPage() {
	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<article className="mx-auto max-w-3xl rounded-box bg-base-100 p-6 shadow-sm sm:p-10">
				<h1 className="mb-8 text-3xl font-bold sm:text-4xl">
					Правила та положення
				</h1>
				{rulesData.map((section, index) => (
					<section
						key={section.title}
						id={`section-${index + 1}`}
						className="scroll-mt-24 border-t border-base-content/10 pt-8 mb-8 last:mb-0"
					>
						<h2 className="mb-4 text-2xl font-semibold">{section.title}</h2>
						<ul className="space-y-1">
							{section.rules.map((rule) => {
								const { number, text } = parseRule(rule);
								if (!number) {
									return (
										<li key={rule} className="leading-relaxed">
											{text}
										</li>
									);
								}
								const anchor = anchorFor(number);
								return (
									<li
										key={rule}
										id={anchor}
										className="-mx-3 flex scroll-mt-24 gap-3 rounded-lg px-3 py-2 leading-relaxed target:bg-accent/10"
									>
										<a
											href={`#${anchor}`}
											className="shrink-0 font-semibold text-accent tabular-nums hover:underline"
											aria-label={`Посилання на правило ${number}`}
										>
											{number}
										</a>
										<span>{text}</span>
									</li>
								);
							})}
						</ul>
					</section>
				))}
			</article>
		</PageTransitionWrapper>
	);
}
