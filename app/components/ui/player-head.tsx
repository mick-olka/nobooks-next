import { cn } from "@/app/utils/cn";

/**
 * Players with a face in public/skins/faces (8×8, cut from their skin with
 * the hat layer). Nicknames on the server don't always match a Mojang
 * account, so services that look skins up by name can show the wrong one.
 */
const FACES = new Set([
	"35tqdv",
	"albert_wesker",
	"anfox",
	"artemus_1",
	"artisseg",
	"bdsmfather",
	"clone6896",
	"cucumber8071",
	"danons_",
	"dark_light___",
	"dimopay",
	"ego_virsum",
	"ensurer",
	"evergetis",
	"fixnot_yt",
	"feeld_73",
	"fixnot2906",
	"forestspeyer",
	"globus_aboba",
	"ilovemyfroggy",
	"ivankopdiddy",
	"liquidator_123",
	"marseille2666",
	"mordehai",
	"nazariich",
	"p2shok",
	"pistrunchik",
	"pumenbro",
	"sheol",
	"shurachmur",
	"sladosti",
	"spencer",
	"the_dark",
	"terminator",
	"vladislave1",
	"winchester269",
	"xartamc",
	"yamtom_",
	"yarooslave",
	"_metraa_",
	"_sdimas_",
	"bibigon",
	"bobinbobinboobs",
	"chuwick",
	"demoralize",
	"deshko",
	"edwa",
	"enwoody",
	"hoholka",
	"iqora",
	"lemon124290",
	"marvel_red",
	"melanholyy",
	"mioriss",
	"molli_22",
	"msxxxq",
	"murmi2k",
	"qyotto",
	"sex",
	"sweet_chifir",
	"tussikk",
]);

type Props = { name: string; size?: number; className?: string };

/** Players without a face file get the default Steve head. */
export const PlayerHead = ({ name, size = 32, className }: Props) => {
	const key = name.toLowerCase();
	const src = FACES.has(key) ? `/skins/faces/${key}.png` : "/skins/steve.png";
	return (
		// biome-ignore lint/performance/noImgElement: an 8×8 pixel-art file gains nothing from next/image
		<img
			src={src}
			alt=""
			width={size}
			height={size}
			className={cn(
				"shrink-0 rounded-sm bg-base-content/10 ring-1 ring-base-content/25 shadow-xs [image-rendering:pixelated]",
				className,
			)}
		/>
	);
};
