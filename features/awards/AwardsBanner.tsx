"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AWARDS_TITLE, formatKyiv, VOTING, votingPhase } from "./data";

/**
 * Awards strip for the noboobs.world home page, a quiet take on a Minecraft toast:
 * the same dark translucent panel as the hero's server-IP box, an inventory slot with an
 * enchanted (glinting) gold cup, a yellow title, a grey date line and, on the right,
 * a live countdown to the next step (from sm width up).
 *
 * Put it as the LAST child of the hero's button-row div (the outer
 * `flex justify-center gap-4 mx-auto mt-4 flex-wrap`), after the Discord/Telegram div:
 *
 *   <Link href="/start">…Почати грати…</Link>
 *   <div className="flex justify-center gap-4 flex-wrap">…Discord, Telegram…</div>
 *   <AwardsBanner />
 *
 * It takes a row of its own (`basis-full`), up to the width of the three buttons above it.
 * Text follows the voting window in data/shortlist.json, then the ceremony, and the strip
 * hides itself 3 h after the ceremony. Self-contained: Tailwind + daisyUI classes plus one
 * small inline <style> for the glint; no extra CSS files or images.
 */

/** Ceremony on the stadium: Saturday 19.12, 19:00 Kyiv. */
const CEREMONY = new Date("2026-12-19T19:00:00+02:00");
/** Stop showing the strip this long after the ceremony starts. */
const HIDE_AFTER_MS = 3 * 60 * 60 * 1000;

type Stage = "before" | "open" | "ceremony" | "hidden";

function stageAt(now: Date): Stage {
	const phase = votingPhase(now);
	if (phase !== "after") return phase;
	return now.getTime() < CEREMONY.getTime() + HIDE_AFTER_MS
		? "ceremony"
		: "hidden";
}

const pluralRules = new Intl.PluralRules("uk");
const days = (n: number) => {
	const r = pluralRules.select(n);
	return `${n} ${r === "one" ? "день" : r === "few" ? "дні" : "днів"}`;
};

/** «4 дні 5 год», «7 год 12 хв», «3 хв». Minute precision is enough for a 60 s tick. */
function timeLeft(ms: number): string {
	const d = Math.floor(ms / 86_400_000);
	const h = Math.floor((ms % 86_400_000) / 3_600_000);
	const m = Math.floor((ms % 3_600_000) / 60_000);
	if (d > 0) return h > 0 ? `${days(d)} ${h} год` : days(d);
	if (h > 0) return m > 0 ? `${h} год ${m} хв` : `${h} год`;
	return `${Math.max(m, 1)} хв`;
}

/** Right-hand countdown: small grey label over the remaining time. */
function countdown(stage: Stage, now: number): [string, string] | null {
	const until = (label: string, target: Date | null) =>
		target && target.getTime() > now
			? ([label, timeLeft(target.getTime() - now)] as [string, string])
			: null;
	if (stage === "before") return until("до старту", VOTING.opens);
	if (stage === "open") return until("до кінця", VOTING.closes);
	if (stage === "ceremony")
		return until("до церемонії", CEREMONY) ?? ["церемонія", "вже йде!"];
	return null;
}

const GOLD = "#FFDD00"; // the site's «Підтримай сервер» yellow

/** 12×11 pixel cup, one rect per run: [y, x, width]. */
const CUP: [number, number, number][] = [
	[0, 0, 12],
	[1, 0, 1],
	[1, 2, 8],
	[1, 11, 1],
	[2, 0, 1],
	[2, 2, 8],
	[2, 11, 1],
	[3, 1, 10],
	[4, 2, 8],
	[5, 3, 6],
	[6, 4, 4],
	[7, 5, 2],
	[8, 5, 2],
	[9, 3, 6],
	[10, 3, 6],
];
const CUP_MASK = `url("data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 11' shape-rendering='crispEdges'><path d='${CUP.map(
		([y, x, w]) => `M${x} ${y}h${w}v1h-${w}z`,
	).join("")}'/></svg>`,
)}")`;

// Enchanted-item glint, as on an enchanted item in game: a purple sheen keeps sweeping the cup.
const GLINT_CSS = `
@keyframes nb-awards-glint { 0% { background-position: 130% 0 } 55%, 100% { background-position: -30% 0 } }
.nb-awards-glint {
  background: linear-gradient(115deg, transparent 35%, rgba(170,90,255,.8) 45%, rgba(255,255,255,.7) 50%, rgba(170,90,255,.8) 55%, transparent 65%);
  background-size: 300% 100%;
  background-position: -30% 0;
  animation: nb-awards-glint 3.6s linear infinite;
}
@media (prefers-reduced-motion: reduce) { .nb-awards-glint { animation: none; opacity: 0 } }
`;

export default function AwardsBanner({
	className = "",
}: {
	className?: string;
}) {
	// Resolved on the client so a cached/static home page still shows the right text.
	const [now, setNow] = useState<number | null>(null);

	useEffect(() => {
		// Dev only: ?now=2026-12-15T00:00:00%2B02:00 previews another moment.
		const override =
			process.env.NODE_ENV !== "production"
				? new URLSearchParams(window.location.search).get("now")
				: null;
		const offset =
			override && !Number.isNaN(Date.parse(override))
				? Date.parse(override) - Date.now()
				: 0;
		const tick = () => setNow(Date.now() + offset);
		tick();
		const id = setInterval(tick, 60_000);
		return () => clearInterval(id);
	}, []);

	const stage = now === null ? null : stageAt(new Date(now));
	if (stage === "hidden") return null;

	const detail =
		stage === "open"
			? VOTING.closes
				? `голосування до ${formatKyiv(VOTING.closes)}`
				: "голосування триває"
			: stage === "ceremony"
				? `церемонія ${formatKyiv(CEREMONY)}`
				: VOTING.opens
					? `голосування з ${formatKyiv(VOTING.opens)}`
					: "номінанти вже тут";
	const left = stage !== null && now !== null ? countdown(stage, now) : null;

	return (
		<Link
			href="/awards"
			title={
				stage === "ceremony" ? "Церемонія нагородження на стадіоні" : undefined
			}
			// null = stage not resolved yet: keep the space so the hero doesn't jump.
			className={`mx-auto flex w-full max-w-[38rem] basis-full items-center gap-3 rounded-box border border-base-content/10 bg-base-300/85 px-3 py-2 text-left shadow-lg backdrop-blur-sm transition-colors hover:border-[#FFDD00]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDD00] ${
				stage === null ? "invisible" : ""
			} ${className}`}
		>
			<style>{GLINT_CSS}</style>
			{/* inventory slot */}
			<span className="grid size-11 shrink-0 place-items-center border-2 border-t-black/50 border-l-black/50 border-r-white/10 border-b-white/10 bg-black/30">
				<span
					className="relative block h-[27px] w-[30px] overflow-hidden"
					style={{
						maskImage: CUP_MASK,
						WebkitMaskImage: CUP_MASK,
						maskSize: "100% 100%",
						WebkitMaskSize: "100% 100%",
					}}
					aria-hidden
				>
					<span
						className="absolute inset-0"
						style={{
							background: `linear-gradient(90deg, ${GOLD} 75%, #C9A800 75%)`,
						}}
					/>
					<span className="nb-awards-glint absolute inset-0" />
				</span>
			</span>
			<span className="flex min-w-0 flex-1 flex-col leading-tight">
				<span style={{ color: GOLD }}>{AWARDS_TITLE}</span>
				<span className="text-sm text-base-content/60">{detail}</span>
			</span>
			{left && (
				<span className="hidden shrink-0 flex-col items-end border-l border-base-content/10 pl-3 leading-tight sm:flex">
					<span className="text-sm text-base-content/60">{left[0]}</span>
					<span className="whitespace-nowrap text-base-content">{left[1]}</span>
				</span>
			)}
		</Link>
	);
}
