import { CATEGORIES } from "@/features/awards/data";
import { type Photo, ShowcaseRow } from "./showcase-row";

/** Player screenshots in public/photos. */
const SCREENSHOTS: Photo[] = [
	{ src: "/photos/group-bench.webp", alt: "Гравці сидять разом на лаві" },
	{ src: "/photos/boat.webp", alt: "Двоє гравців у човні посеред моря" },
	{ src: "/photos/village.webp", alt: "Гравці в селі біля води" },
	{ src: "/photos/cave-party.webp", alt: "Вечірка в печері" },
	{ src: "/photos/cathedral.webp", alt: "Собор із маками всередині" },
	{ src: "/photos/old-spawn.webp", alt: "Гравці на старому спавні" },
	{ src: "/photos/poppy-island.webp", alt: "Острів, засаджений маками" },
	{ src: "/photos/enwoody.webp", alt: "Троє гравців фотографуються разом" },
	{ src: "/photos/burning-house.webp", alt: "Дерев'яний будинок горить" },
	{ src: "/photos/spawn.webp", alt: "Спавн згори" },
];

/** First photo of every build in the awards shortlist (data/shortlist.json). */
const BUILDS: Photo[] = CATEGORIES.filter(
	(category) => category.group === "buildings" && !category.disabled,
).flatMap((category) =>
	category.nominees.flatMap((nominee) => {
		const src = nominee.images?.[0] ?? nominee.image;
		return src ? [{ src, alt: nominee.name }] : [];
	}),
);

/** Builds and screenshots taking turns, so the row doesn't bunch up. */
const PHOTOS: Photo[] = Array.from(
	{ length: Math.max(BUILDS.length, SCREENSHOTS.length) },
	(_, i) => [BUILDS[i], SCREENSHOTS[i]],
)
	.flat()
	.filter((photo): photo is Photo => Boolean(photo));

export const HomeShowcase = () => (
	<section className="mx-auto max-w-5xl px-4 py-12">
		<ShowcaseRow title="Кадри з сервера" photos={PHOTOS} />
	</section>
);
