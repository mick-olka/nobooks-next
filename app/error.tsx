"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorBoundary({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		console.error(error);
	}, [error]);

	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
			<h1 className="text-3xl">Щось пішло не так</h1>
			<p className="max-w-md text-base-content/70">
				Спробуй ще раз. Якщо не допоможе, напиши адміністрації в Discord.
			</p>
			<div className="flex flex-wrap justify-center gap-2">
				<button type="button" className="btn btn-accent" onClick={reset}>
					Спробувати ще раз
				</button>
				<Link href="/" className="btn btn-ghost">
					На головну
				</Link>
			</div>
		</div>
	);
}
