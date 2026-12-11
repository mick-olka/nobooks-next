import type { Season } from "@/app/lib/season";

/**
 * Real 16x16 Minecraft seasonal ground flora growing up from the bottom of the
 * hero or the top edge of the footer in Spring, Summer, and Autumn.
 */

type FloraSpec = {
	src: string;
	size?: number;
	height?: number;
	glow?: string;
	staticBlock?: boolean;
};

const FLORA_BY_SEASON: Partial<Record<Season, FloraSpec[]>> = {
	spring: [
		{ src: "/images/season/flowers/pink_tulip.png" },
		{ src: "/images/season/flowers/oxeye_daisy.png" },
		{ src: "/images/season/flowers/allium.png" },
		{ src: "/images/season/flowers/cherry_sapling.png", size: 40 },
		{ src: "/images/season/flowers/cornflower.png" },
		{ src: "/images/season/flowers/dandelion.png" },
		{ src: "/images/season/flowers/poppy.png" },
	],
	summer: [
		{ src: "/images/season/summer/sunflower.png", size: 32, height: 48 },
		{
			src: "/images/season/summer/firefly_bush.png",
			size: 36,
			glow: "rgba(253, 224, 71, 0.45)",
		},
		{ src: "/images/season/summer/wildflowers.png", size: 30 },
		{ src: "/images/season/summer/rose_bush_top.png", size: 36 },
		{ src: "/images/season/summer/dandelion.png", size: 30 },
	],
	autumn: [
		{ src: "/images/season/autumn/sweet_berry_bush.png", size: 36 },
		{ src: "/images/season/autumn/red_mushroom.png", size: 28 },
		{ src: "/images/season/autumn/orange_tulip.png", size: 32 },
		{ src: "/images/season/autumn/brown_mushroom.png", size: 28 },
		{ src: "/images/season/autumn/torchflower.png", size: 34 },
		{ src: "/images/season/autumn/dead_bush.png", size: 32 },
		{
			src: "/images/season/autumn/jack_o_lantern.png",
			size: 28,
			glow: "rgba(251, 146, 60, 0.55)",
			staticBlock: true,
		},
	],
};

export const SeasonalEdge = ({
	season,
	placement = "above",
}: {
	season: Season;
	/** "above" sits on top of a container's upper edge (footer); "inside" sits flush along its bottom edge (hero). */
	placement?: "above" | "inside";
}) => {
	const pool = FLORA_BY_SEASON[season];
	if (!pool) return null;

	const count = season === "summer" ? 24 : 28;
	const items = Array.from({ length: count }, (_, idx) => {
		const spec = pool[(idx * 3 + (idx % 2)) % pool.length];
		const size = spec.size ?? (idx % 3 === 0 ? 34 : 30);
		return {
			id: idx,
			src: spec.src,
			width: size,
			height: spec.height ?? size,
			glow: spec.glow,
			staticBlock: spec.staticBlock ?? false,
			delay: `${((idx * 0.31) % 3.2).toFixed(2)}s`,
			mobileHide: idx % 2 === 1,
		};
	});

	return (
		<div
			aria-hidden="true"
			className={`pointer-events-none absolute inset-x-0 z-20 overflow-hidden ${
				placement === "inside" ? "bottom-0" : "bottom-full"
			}`}
		>
			<ul className="flex w-full items-end justify-around px-2">
				{items.map(
					({
						id,
						src,
						width,
						height,
						glow,
						staticBlock,
						delay,
						mobileHide,
					}) => (
						<li key={id} className={mobileHide ? "hidden sm:block" : "block"}>
							{/* biome-ignore lint/performance/noImgElement: 16x16 literal Minecraft texture */}
							<img
								src={src}
								alt=""
								width={width}
								height={height}
								className={`block [image-rendering:pixelated] ${
									staticBlock ? "" : "flower-sway"
								}`}
								style={{
									width: `${width}px`,
									height: `${height}px`,
									animationDelay: staticBlock ? undefined : delay,
									filter: glow ? `drop-shadow(0 0 8px ${glow})` : undefined,
								}}
							/>
						</li>
					),
				)}
			</ul>
		</div>
	);
};
