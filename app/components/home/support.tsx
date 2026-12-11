import Link from "next/link";
import { constants } from "@/app/utils";

export const HomeSupport = () => (
	<section className="mx-auto max-w-5xl px-4 py-12">
		<div className="flex flex-col gap-4 rounded-box border border-accent/20 bg-base-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
			<div>
				<h2 className="mb-2 text-2xl">Підтримай сервер</h2>
				<p className="leading-relaxed text-base-content/80">
					Сервер тримається на донатах гравців. Від 200 грн отримуєш капелюх у
					грі.
				</p>
			</div>
			<div className="flex shrink-0 flex-wrap gap-2">
				{constants.DONATE_URL && (
					<a
						href={constants.DONATE_URL}
						target="_blank"
						rel="noreferrer"
						className="btn btn-accent"
					>
						Задонатити
					</a>
				)}
				<Link href="/wiki/hats" className="btn btn-outline">
					Які є капелюхи
				</Link>
			</div>
		</div>
	</section>
);
