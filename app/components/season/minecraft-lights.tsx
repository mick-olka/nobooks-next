/**
 * Real pixel-art Minecraft Lantern & Soul Lantern garland hanging from
 * Minecraft iron chains across the full viewport width beneath the header in Winter.
 */

const LANTERN_TYPES = [
	{
		src: "/images/season/lantern.png",
		glow: "rgba(249, 184, 52, 0.55)",
	},
	{
		src: "/images/season/soul-lantern.png",
		glow: "rgba(72, 224, 232, 0.55)",
	},
] as const;

/** A garland of `count` lanterns, alternating the two kinds. */
const makeLights = (count: number) =>
	Array.from({ length: count }, (_, idx) => {
		const kind = LANTERN_TYPES[idx % LANTERN_TYPES.length];
		return {
			id: idx,
			src: kind.src,
			glow: kind.glow,
			chainHeight: [8, 16, 22, 14, 8, 18][idx % 6],
			delay: `${((idx * 0.41) % 2.6).toFixed(2)}s`,
		};
	});

/**
 * One row per screen size, as many lanterns as fit without squeezing:
 * 8 on phones, 12 from sm, 24 from xl.
 */
const ROWS = [
	{ lights: makeLights(8), className: "flex sm:hidden" },
	{ lights: makeLights(12), className: "hidden sm:flex xl:hidden" },
	{ lights: makeLights(24), className: "hidden xl:flex" },
];

export const MinecraftLights = () => (
	<div
		aria-hidden="true"
		className="pointer-events-none absolute inset-x-0 top-full z-20 overflow-hidden"
	>
		{/* Iron support bar */}
		<div className="h-[2px] w-full bg-slate-700/75" />
		{ROWS.map((row) => (
			<ul
				key={row.lights.length}
				className={`w-full items-start justify-around px-2 ${row.className}`}
			>
				{row.lights.map(({ id, src, glow, chainHeight, delay }) => (
					<li key={id} className="flex shrink-0 flex-col items-center">
						{/* Minecraft iron chain */}
						<span
							className="block w-6 bg-repeat-y bg-top [image-rendering:pixelated]"
							style={{
								height: `${chainHeight}px`,
								backgroundImage: "url('/images/season/chain.png')",
								backgroundSize: "24px 24px",
							}}
						/>
						{/* Literal 16x16 Minecraft lantern sprite */}
						{/* biome-ignore lint/performance/noImgElement: 16x16 pixel-art sprite rendered with image-rendering:pixelated */}
						<img
							src={src}
							alt=""
							width={44}
							height={44}
							className="mc-light-pulse -mt-1.5 h-9 w-9 shrink-0 sm:h-11 sm:w-11 [image-rendering:pixelated]"
							style={{
								animationDelay: delay,
								filter: `drop-shadow(0 0 10px ${glow})`,
							}}
						/>
					</li>
				))}
			</ul>
		))}
	</div>
);
