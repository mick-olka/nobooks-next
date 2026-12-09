"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export type Photo = { src: string; alt: string };

/** One row of photos you scroll with the arrows, or by swiping on a phone. */
export const ShowcaseRow = ({
	title,
	photos,
}: {
	title: string;
	photos: Photo[];
}) => {
	const rowRef = useRef<HTMLUListElement>(null);
	const [atStart, setAtStart] = useState(true);
	const [atEnd, setAtEnd] = useState(false);
	// Index of the photo shown full screen, or null.
	const [open, setOpen] = useState<number | null>(null);

	const update = useCallback(() => {
		const row = rowRef.current;
		if (!row) return;
		setAtStart(row.scrollLeft <= 1);
		setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
	}, []);

	useEffect(() => {
		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, [update]);

	useEffect(() => {
		if (open === null) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(null);
			if (event.key === "ArrowRight")
				setOpen((i) => (i === null ? i : (i + 1) % photos.length));
			if (event.key === "ArrowLeft")
				setOpen((i) =>
					i === null ? i : (i - 1 + photos.length) % photos.length,
				);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, photos.length]);

	const scrollBy = (direction: 1 | -1) => {
		const row = rowRef.current;
		if (!row) return;
		row.scrollBy({
			left: direction * row.clientWidth * 0.9,
			behavior: "smooth",
		});
	};

	const arrowClass = "btn btn-ghost btn-sm btn-square text-xl";

	return (
		<>
			<div className="mb-6 flex items-center justify-between gap-2">
				<h2 className="text-2xl sm:text-3xl">{title}</h2>
				<div className="flex gap-1">
					<button
						type="button"
						aria-label="Попередні фото"
						onClick={() => scrollBy(-1)}
						disabled={atStart}
						className={arrowClass}
					>
						‹
					</button>
					<button
						type="button"
						aria-label="Наступні фото"
						onClick={() => scrollBy(1)}
						disabled={atEnd}
						className={arrowClass}
					>
						›
					</button>
				</div>
			</div>
			<ul
				ref={rowRef}
				onScroll={update}
				className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
			>
				{photos.map((photo, index) => (
					<li key={photo.src} className="shrink-0 snap-start">
						<button
							type="button"
							onClick={() => setOpen(index)}
							aria-label={`Відкрити фото: ${photo.alt}`}
							className="relative block aspect-video w-72 cursor-zoom-in overflow-hidden rounded-box sm:w-80"
						>
							<Image
								src={photo.src}
								alt={photo.alt}
								width={320}
								height={180}
								quality={70}
								className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
							/>
						</button>
					</li>
				))}
			</ul>
			{open !== null && (
				<div
					role="dialog"
					aria-modal="true"
					aria-label={photos[open].alt}
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
					onClick={() => setOpen(null)}
					onKeyDown={() => {}}
				>
					<div className="relative h-full max-h-[85vh] w-full max-w-6xl">
						<Image
							src={photos[open].src}
							alt={photos[open].alt}
							fill
							sizes="100vw"
							className="object-contain"
						/>
					</div>
					<button
						type="button"
						aria-label="Закрити"
						className="btn btn-circle btn-ghost absolute top-4 right-4 text-2xl"
					>
						✕
					</button>
				</div>
			)}
		</>
	);
};
