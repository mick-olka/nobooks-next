import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { PageTransitionWrapper } from "@/app/components";
import { constants } from "@/app/utils";
import { FaqPane } from "./faq-pane";
import { parseFaq } from "./parse";

export const metadata: Metadata = {
	title: "Часті питання",
};

const getFaqItems = () => {
	const dataDir = path.join(process.cwd(), "app/faq/data");
	const files = readdirSync(dataDir)
		.filter((file) => file.endsWith(".md"))
		.map((file) => readFileSync(path.join(dataDir, file), "utf-8"));
	return parseFaq(files);
};

const faqItems = getFaqItems();

export default function FaqPage() {
	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<div className="mx-auto max-w-3xl">
				<h1 className="mb-2 text-3xl sm:text-4xl">Часті питання</h1>
				<p className="mb-8 text-base-content/70">
					Не знайшов відповіді? Питай у нашому{" "}
					<a
						className="link link-accent"
						href={constants.DISCORD_URL}
						target="_blank"
						rel="noreferrer"
					>
						Discord
					</a>
					.
				</p>
				<FaqPane items={faqItems} />
			</div>
		</PageTransitionWrapper>
	);
}
