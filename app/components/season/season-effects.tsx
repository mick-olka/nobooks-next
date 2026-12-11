"use client";

import { useEffect, useRef } from "react";
import type { Season } from "@/app/lib/season";

type Particle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	size: number;
	alpha: number;
	phase: number;
	rot: number;
	vrot: number;
	color: string;
	spriteIdx: number;
};

const WINTER_COLORS = ["#E0F2FE", "#BAE6FD", "#FFFFFF"];
const CHERRY_SPRITES = [
	"/images/season/petals/cherry_0.png",
	"/images/season/petals/cherry_1.png",
	"/images/season/petals/cherry_2.png",
	"/images/season/petals/cherry_3.png",
	"/images/season/petals/cherry_4.png",
	"/images/season/petals/cherry_5.png",
];
const AUTUMN_SPRITES = [
	"/images/season/autumn-leaves/leaf_0.png",
	"/images/season/autumn-leaves/leaf_1.png",
	"/images/season/autumn-leaves/leaf_2.png",
	"/images/season/autumn-leaves/leaf_3.png",
	"/images/season/autumn-leaves/leaf_4.png",
	"/images/season/autumn-leaves/leaf_5.png",
];

/**
 * Subtle Minecraft-styled seasonal particle overlay:
 * - Winter: crisp pixel-square snowflakes drifting downward
 * - Spring: literal Minecraft cherry_0..5 petal sprites drifting gently
 * - Summer: warm softly pulsing Minecraft fireflies floating lazily
 * - Autumn: warm amber/gold leaf sprites drifting & tumbling
 * Pauses when hidden or when prefers-reduced-motion is enabled.
 */
export const SeasonEffects = ({ season }: { season: Season }) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (season === "default") return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		let width = 0;
		let height = 0;
		const resize = () => {
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = width;
			canvas.height = height;
		};
		resize();

		const spriteUrls =
			season === "spring"
				? CHERRY_SPRITES
				: season === "autumn"
					? AUTUMN_SPRITES
					: [];
		const sprites: HTMLImageElement[] = spriteUrls.map((src) => {
			const img = new Image();
			img.src = src;
			return img;
		});

		const count =
			season === "winter"
				? Math.min(30, Math.max(14, Math.floor(width / 50)))
				: season === "summer"
					? Math.min(16, Math.max(8, Math.floor(width / 100)))
					: Math.min(18, Math.max(8, Math.floor(width / 95)));

		const particles: Particle[] = Array.from({ length: count }, () => ({
			x: Math.random() * width,
			y: Math.random() * height,
			vx:
				season === "summer"
					? (Math.random() - 0.5) * 0.35
					: season === "winter"
						? (Math.random() - 0.5) * 0.3
						: 0.28 + Math.random() * 0.4,
			vy:
				season === "summer"
					? (Math.random() - 0.5) * 0.28
					: season === "winter"
						? 0.45 + Math.random() * 0.65
						: 0.35 + Math.random() * 0.45,
			size:
				season === "spring" || season === "autumn"
					? 8 + Math.floor(Math.random() * 4)
					: Math.random() > 0.55
						? 4
						: 3,
			alpha:
				season === "spring" || season === "autumn"
					? 0.3 + Math.random() * 0.22
					: 0.28 + Math.random() * 0.35,
			phase: Math.random() * Math.PI * 2,
			rot: Math.random() * Math.PI * 2,
			vrot: (Math.random() - 0.5) * 0.03,
			color: WINTER_COLORS[Math.floor(Math.random() * WINTER_COLORS.length)],
			spriteIdx: Math.floor(Math.random() * Math.max(1, spriteUrls.length)),
		}));

		let rafId = 0;
		const tick = () => {
			if (!document.hidden) {
				ctx.clearRect(0, 0, width, height);
				ctx.imageSmoothingEnabled = false;
				for (const p of particles) {
					p.phase += season === "summer" ? 0.025 : 0.02;
					if (season === "summer") {
						p.x += p.vx + Math.cos(p.phase) * 0.2;
						p.y += p.vy + Math.sin(p.phase * 0.8) * 0.18;
					} else {
						p.x += p.vx + Math.sin(p.phase) * 0.3;
						p.y += p.vy;
						p.rot += p.vrot;
					}

					if (p.y > height + 16) {
						p.y = -16;
						p.x = Math.random() * width;
					}
					if (p.y < -16) p.y = height + 16;
					if (p.x > width + 16) p.x = -16;
					if (p.x < -16) p.x = width + 16;

					if (season === "winter") {
						ctx.globalAlpha = p.alpha;
						ctx.fillStyle = p.color;
						ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
					} else if (season === "summer") {
						const pulse = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 1.6));
						const px = Math.round(p.x);
						const py = Math.round(p.y);
						// Soft warm halo + crisp 2x2/3x3 pixel firefly core
						ctx.globalAlpha = pulse * 0.35;
						ctx.fillStyle = "#FDE047";
						ctx.fillRect(px - 2, py - 2, p.size + 4, p.size + 4);
						ctx.globalAlpha = pulse;
						ctx.fillStyle = "#FEF08A";
						ctx.fillRect(px, py, p.size, p.size);
					} else {
						const sprite = sprites[p.spriteIdx];
						if (sprite?.complete && sprite.naturalWidth > 0) {
							ctx.globalAlpha = p.alpha;
							ctx.save();
							ctx.translate(Math.round(p.x), Math.round(p.y));
							ctx.rotate(p.rot);
							ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
							ctx.restore();
						}
					}
				}
				ctx.globalAlpha = 1;
			}
			rafId = requestAnimationFrame(tick);
		};

		window.addEventListener("resize", resize);
		rafId = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener("resize", resize);
		};
	}, [season]);

	if (season === "default") return null;

	return (
		<div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30">
			<canvas ref={canvasRef} className="h-full w-full" />
		</div>
	);
};
