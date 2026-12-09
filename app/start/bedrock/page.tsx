import type { Metadata } from "next";
import { PageTransitionWrapper } from "../../components";
import { StartGuide } from "../guide";

export const metadata: Metadata = {
	title: "Грати з Bedrock",
};

export default function BedrockPage() {
	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<StartGuide platform="bedrock" />
		</PageTransitionWrapper>
	);
}
