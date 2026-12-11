import type { Metadata } from "next";
import { Geist_Mono, Geologica } from "next/font/google";
import "./globals.css";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { getUser } from "@/app/auth";
import { LayoutFooter, LayoutHeader } from "@/app/components";
import { SeasonEffects } from "@/app/components/season";
import { getActiveSeason } from "@/app/lib/data/site-settings";
import { constants } from "@/app/utils";

const bodyFont = Geologica({
	variable: "--font-body",
	subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

const SITE_DESCRIPTION =
	"Український ванільний+ Майнкрафт сервер для Java та Bedrock гравців. Java: mc.noboobs.world";

export const metadata: Metadata = {
	metadataBase: new URL(constants.SITE_URL),
	title: {
		default: "no boobs",
		template: "%s · no boobs",
	},
	description: SITE_DESCRIPTION,
	icons: {
		icon: "/favicon.ico",
	},
	openGraph: {
		type: "website",
		siteName: "no boobs",
		locale: "uk_UA",
		title: "no boobs",
		description: SITE_DESCRIPTION,
		images: [
			{
				url: "/images/bg1.png",
				width: 1280,
				height: 720,
				alt: "Сервер no boobs",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
	},
};

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const [user, season] = await Promise.all([getUser(), getActiveSeason()]);
	return (
		<html lang="uk" data-theme="dark" data-season={season}>
			<body
				className={`${bodyFont.variable} ${geistMono.variable} antialiased`}
			>
				<AnimatePresence mode="wait">
					<div className="flex min-h-screen flex-col overflow-x-hidden">
						<LayoutHeader userName={user?.name} season={season} />
						<main className="flex-1 bg-base-200">{children}</main>
						<LayoutFooter season={season} />
					</div>
				</AnimatePresence>
				<SeasonEffects season={season} />
				<Toaster />
			</body>
		</html>
	);
}
