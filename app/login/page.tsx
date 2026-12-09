import type { Metadata } from "next";
import { DiscordIcon } from "@/app/components/icons/discord";
import { signInWithDiscord } from "./actions";

export const metadata: Metadata = {
	title: "Вхід",
};

export default function LoginPage() {
	return (
		<div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
			<form className="w-full max-w-sm rounded-box border border-base-content/5 bg-base-100 p-8 text-center">
				<h1 className="mb-2 text-3xl">Кабінет</h1>
				<p className="mb-6 text-base-content/70">
					Увійди через Discord, щоб бачити свою статистику на сервері.
				</p>
				<button
					type="submit"
					formAction={signInWithDiscord}
					className="btn w-full border-none bg-[#5865F2] text-white hover:bg-[#4752C4]"
				>
					<DiscordIcon />
					Увійти через Discord
				</button>
			</form>
		</div>
	);
}
