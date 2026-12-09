"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type {
	CategoryGroup,
	DisplayStatus,
	Nominee,
	NomineeStats,
} from "./types";

interface Props {
	nominee: Nominee;
	group: CategoryGroup;
	status: DisplayStatus;
	isMine: boolean;
	isSelf?: boolean;
	isPending: boolean;
	disabled: boolean;
	reserveThumbStrip?: boolean;
	onVote: () => void;
}

type Media =
	| { kind: "image"; url: string }
	| { kind: "video"; url: string; poster?: string };

function MediaView({
	item,
	alt,
	className,
	inLightbox = false,
}: {
	item: Media;
	alt: string;
	className: string;
	inLightbox?: boolean;
}) {
	if (item.kind === "video") {
		return (
			// biome-ignore lint/a11y/useMediaCaption: nominee clips are short gameplay recordings with no captions available
			<video
				key={item.url}
				src={item.url}
				poster={item.poster}
				controls
				playsInline
				preload={item.poster ? "none" : "metadata"}
				className={`${className} bg-black`}
			/>
		);
	}
	if (!item.url.trim()) return null;
	return (
		<img
			src={item.url}
			alt={alt}
			className={className}
			loading={inLightbox ? undefined : "lazy"}
		/>
	);
}

function Thumb({ item }: { item: Media }) {
	const src = item.kind === "video" ? item.poster : item.url;
	return (
		<>
			{src ? (
				<img
					src={src}
					alt=""
					className="h-full w-full object-cover"
					loading="lazy"
				/>
			) : (
				<span className="block h-full w-full bg-base-300" />
			)}
			{item.kind === "video" && (
				<span
					className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-white"
					aria-hidden
				>
					▶
				</span>
			)}
		</>
	);
}

function HeadImg({ local, fallback }: { local: string; fallback: string }) {
	const [src, setSrc] = useState(local);
	const ref = useRef<HTMLImageElement>(null);
	// The image can fail before hydration (so onError never fires): check once mounted.
	useEffect(() => {
		const img = ref.current;

		if (img?.complete && img.naturalWidth === 0) setSrc(fallback);
	}, [fallback]);
	if (!src.trim()) return null;
	return (
		<img
			ref={ref}
			src={src}
			alt=""
			width={48}
			height={48}
			className="h-12 w-12 shrink-0 rounded-md bg-base-content/10 ring-1 ring-base-content/25 shadow-xs [image-rendering:pixelated]"
			onError={() => setSrc(fallback)}
		/>
	);
}

function formatThousands(n: number): string {
	return n >= 1000 ? `${Math.round(n / 1000)} тис.` : String(n);
}

function StatsRow({ stats }: { stats: NomineeStats }) {
	const items = [
		stats.hours !== undefined && { label: "год", value: String(stats.hours) },
		stats.mined !== undefined && {
			label: "добув",
			value: formatThousands(stats.mined),
		},
		stats.placed !== undefined && {
			label: "поставив",
			value: formatThousands(stats.placed),
		},
	].filter(Boolean) as { label: string; value: string }[];
	if (items.length === 0) return null;
	return (
		<div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
			{items.map((s) => (
				<div key={s.label} className="rounded-md bg-base-200 px-1 py-1.5">
					<div className="text-base leading-tight text-base-content">
						{s.value}
					</div>
					<div className="text-xs text-base-content/50">{s.label}</div>
				</div>
			))}
		</div>
	);
}

export default function NomineeCard({
	nominee,
	group,
	status,
	isMine,
	isSelf = false,
	isPending,
	disabled,
	reserveThumbStrip = false,
	onVote,
}: Props) {
	const media = useMemo<Media[]>(() => {
		// A nominee with video shows only the video (its own first frame is the preview).
		const videos = (nominee.videos ?? []).filter(Boolean);
		if (videos.length > 0) return videos.map((url) => ({ kind: "video", url }));

		const images: string[] = [];
		if (nominee.image) images.push(nominee.image);
		for (const url of nominee.images ?? [])
			if (url && !images.includes(url)) images.push(url);
		return images.map((url) => ({ kind: "image", url }));
	}, [nominee.image, nominee.images, nominee.videos]);

	// Player nominations without their own media show the player's Minecraft head instead.
	const showHead = group === "players" && media.length === 0;
	// Heads cut from the players' real skins live in public/heads/<nick in lowercase>.png;
	// players without a file there fall back to the mc-heads.net lookup.
	const localHead = `/heads/${encodeURIComponent(nominee.name.toLowerCase())}.png`;
	const remoteHead = `https://mc-heads.net/avatar/${encodeURIComponent(nominee.name)}/128`;

	const [activeIdx, setActiveIdx] = useState(0);
	const [lightboxOpen, setLightboxOpen] = useState(false);
	const lightboxRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (lightboxOpen) {
			lightboxRef.current?.showModal();
		}
	}, [lightboxOpen]);

	const safeIdx = activeIdx < media.length ? activeIdx : 0;
	const active = media[safeIdx];

	const step = (delta: number) => {
		if (media.length <= 1) return;
		setActiveIdx((i) => (i + delta + media.length) % media.length);
	};

	return (
		<article
			className={`flex flex-col overflow-hidden rounded-box border bg-base-100 transition-colors ${
				isMine
					? "border-accent shadow-[0_0_0_1px_var(--color-accent)]"
					: "border-base-content/10 hover:border-base-content/25"
			}`}
		>
			{showHead ? (
				<div className="flex items-center gap-3 p-4 pb-0">
					{}
					<HeadImg local={localHead} fallback={remoteHead} />
					<h4 className="text-lg leading-tight break-words">{nominee.name}</h4>
				</div>
			) : (
				<>
					<div className="relative aspect-video shrink-0 overflow-hidden bg-base-300">
						{!active ? (
							<div
								className="absolute inset-0 flex items-center justify-center text-4xl opacity-30"
								aria-hidden
							>
								🧱
							</div>
						) : active.kind === "video" ? (
							<MediaView
								item={active}
								alt={nominee.name}
								className="absolute inset-0 h-full w-full object-contain"
							/>
						) : (
							<button
								type="button"
								onClick={() => setLightboxOpen(true)}
								title="Відкрити фото на весь екран"
								className="group absolute inset-0 block h-full w-full cursor-zoom-in focus:outline-none"
							>
								<MediaView
									item={active}
									alt={nominee.name}
									className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
								/>
							</button>
						)}
						{isMine && (
							<span className="badge badge-accent absolute top-2 right-2">
								Твій голос
							</span>
						)}
						{media.length > 1 && (
							<span className="badge badge-neutral badge-xs pointer-events-none absolute right-2 bottom-2 bg-base-300/80 text-base-content">
								{safeIdx + 1} / {media.length}
							</span>
						)}
					</div>

					{media.length > 1 ? (
						<div className="flex gap-1.5 overflow-x-auto px-3 pt-2.5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
							{media.map((item, idx) => (
								<button
									key={item.url}
									type="button"
									onClick={() => setActiveIdx(idx)}
									aria-label={`${item.kind === "video" ? "Відео" : "Фото"} ${idx + 1} з ${media.length}`}
									aria-current={idx === safeIdx ? "true" : undefined}
									className={`relative aspect-video h-10 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all ${
										idx === safeIdx
											? "border-accent opacity-100"
											: "border-transparent opacity-60 hover:border-base-content/30 hover:opacity-100"
									}`}
								>
									<Thumb item={item} />
								</button>
							))}
						</div>
					) : (
						reserveThumbStrip && <div className="h-[52px]" aria-hidden="true" />
					)}

					<h4 className="px-4 pt-3 text-lg leading-tight break-words">
						{nominee.name}
					</h4>
				</>
			)}

			<div className="flex flex-1 flex-col gap-1 px-4 pt-1 pb-4 text-sm text-base-content/70">
				{nominee.authors && nominee.authors.length > 0 && (
					<p>
						{group === "players" ? "Учасники" : "Автори"}:{" "}
						{nominee.authors.join(", ")}
					</p>
				)}
				{nominee.coords && (
					<p className="text-base-content/50">📍 {nominee.coords}</p>
				)}
				{nominee.stats && <StatsRow stats={nominee.stats} />}
				{nominee.description && <p className="mt-1">{nominee.description}</p>}

				<div className="mt-auto pt-3">
					{status === "soon" ? (
						<button type="button" className="btn btn-sm w-full" disabled>
							Голосування ще не почалося
						</button>
					) : status === "closed" ? (
						<button
							type="button"
							className={`btn btn-sm w-full ${isMine ? "btn-accent btn-outline" : ""}`}
							disabled
						>
							{isMine ? "Твій голос" : "Голосування завершено"}
						</button>
					) : isSelf && !isMine ? (
						<button
							type="button"
							disabled
							title="Ти не можеш голосувати за себе або власну номінацію"
							className="btn btn-sm w-full"
						>
							Не можна голосувати за себе
						</button>
					) : (
						<button
							type="button"
							onClick={onVote}
							disabled={disabled}
							aria-pressed={isMine}
							title={isMine ? "Натисни, щоб скасувати голос" : undefined}
							className={`btn btn-sm w-full ${isMine ? "btn-accent" : "btn-outline btn-primary"}`}
						>
							{isPending ? (
								<span className="loading loading-spinner loading-xs" />
							) : isMine ? (
								"✓ Твій голос"
							) : (
								"Голосувати"
							)}
						</button>
					)}
				</div>
			</div>

			{lightboxOpen && !showHead && active?.kind === "image" && (
				<dialog
					ref={lightboxRef}
					className="modal"
					onClose={() => setLightboxOpen(false)}
				>
					<div className="modal-box max-w-5xl bg-base-300 p-3">
						<div className="mb-2 flex items-center justify-between gap-2 px-1">
							<span className="truncate text-base">{nominee.name}</span>
							<div className="flex items-center gap-2">
								{media.length > 1 && (
									<span className="text-xs text-base-content/60">
										{safeIdx + 1} / {media.length}
									</span>
								)}
								<form method="dialog">
									<button type="submit" className="btn btn-ghost btn-xs">
										✕
									</button>
								</form>
							</div>
						</div>

						<div className="relative flex items-center justify-center overflow-hidden rounded-box bg-black/40">
							<MediaView
								item={active}
								alt={nominee.name}
								className="max-h-[75vh] w-auto max-w-full object-contain"
								inLightbox
							/>
							{media.length > 1 && (
								<>
									<button
										type="button"
										onClick={() => step(-1)}
										aria-label="Попереднє"
										className="btn btn-circle btn-sm absolute left-2 bg-base-300/80"
									>
										‹
									</button>
									<button
										type="button"
										onClick={() => step(1)}
										aria-label="Наступне"
										className="btn btn-circle btn-sm absolute right-2 bg-base-300/80"
									>
										›
									</button>
								</>
							)}
						</div>

						{media.length > 1 && (
							<div className="mt-2.5 flex justify-center gap-1.5 overflow-x-auto pb-1">
								{media.map((item, idx) => (
									<button
										key={item.url}
										type="button"
										onClick={() => setActiveIdx(idx)}
										className={`relative aspect-video h-12 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all ${
											idx === safeIdx
												? "border-accent opacity-100"
												: "border-transparent opacity-60 hover:opacity-100"
										}`}
									>
										<Thumb item={item} />
									</button>
								))}
							</div>
						)}
					</div>
					<form method="dialog" className="modal-backdrop">
						<button type="submit">закрити</button>
					</form>
				</dialog>
			)}
		</article>
	);
}
