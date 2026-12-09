import Link from "next/link";
import { constants } from "@/app/utils";

export default function ErrorPage() {
	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
			<h1 className="text-3xl">Щось пішло не так</h1>
			<p className="max-w-md text-base-content/70">
				Напиши адміністрації в{" "}
				<a
					className="link link-accent"
					href={constants.DISCORD_URL}
					target="_blank"
					rel="noreferrer"
				>
					Discord
				</a>
				, і ми розберемося.
			</p>
			<Link href="/" className="btn btn-accent">
				На головну
			</Link>
		</div>
	);
}
