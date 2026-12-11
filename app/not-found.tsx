import Link from "next/link";

export default function NotFound() {
	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
			<p className="font-minecraft text-6xl text-accent">404</p>
			<h1 className="text-3xl">Ти заблукав</h1>
			<p className="max-w-md text-base-content/70">
				Такої сторінки нема. Може, її підірвав кріпер, а може, її ніколи й не
				було.
			</p>
			<div className="flex flex-wrap justify-center gap-2">
				<Link href="/" className="btn btn-accent">
					На головну
				</Link>
				<Link href="/wiki" className="btn btn-ghost">
					До вікі
				</Link>
			</div>
		</div>
	);
}
