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

/**
 * How many lanterns fit without squeezing: every 3rd on phones (8),
 * every 2nd from sm (12), all 24 from xl.
 */
function visibility(idx: number): string {
	const base = idx % 3 === 0 ? "flex" : "hidden";
	const sm = idx % 2 === 0 ? "sm:flex" : "sm:hidden";
	return `${base} ${sm} xl:flex`;
}

const LIGHTS = Array.from({ length: 24 }, (_, idx) => {
	const kind = LANTERN_TYPES[idx % LANTERN_TYPES.length];
	return {
		id: idx,
		src: kind.src,
		glow: kind.glow,
		chainHeight: [8, 16, 22, 14, 8, 18][idx % 6],
		delay: `${((idx * 0.41) % 2.6).toFixed(2)}s`,
		visibility: visibility(idx),
	};
});

export const MinecraftLights = () => (
	<div
		aria-hidden="true"
		className="pointer-events-none absolute inset-x-0 top-full z-20 overflow-hidden"
	>
		{/* Iron support bar */}
		<div className="h-[2px] w-full bg-slate-700/75" />
		<ul className="flex w-full items-start justify-around px-2">
			{LIGHTS.map(({ id, src, glow, chainHeight, delay, visibility }) => (
				<li key={id} className={`shrink-0 flex-col items-center ${visibility}`}>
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
	</div>
);
