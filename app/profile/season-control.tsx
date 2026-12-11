"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { setSeasonAction } from "@/app/actions/season";
import type { Season, SeasonSetting } from "@/app/lib/season";

const OPTIONS: { value: SeasonSetting; label: string }[] = [
	{ value: "auto", label: "Авто (за датою)" },
	{ value: "winter", label: "❄️ Зима" },
	{ value: "spring", label: "🌸 Весна" },
	{ value: "summer", label: "☀️ Літо" },
	{ value: "autumn", label: "🍂 Осінь" },
	{ value: "default", label: "Без сезону" },
];

const SEASON_NAMES: Record<Season, string> = {
	winter: "Зима",
	spring: "Весна",
	summer: "Літо",
	autumn: "Осінь",
	default: "Без сезону",
};

type Props = {
	initialSetting: SeasonSetting;
	activeSeason: Season;
};

export const SeasonControl = ({ initialSetting, activeSeason }: Props) => {
	const router = useRouter();
	const [setting, setSetting] = useState<SeasonSetting>(initialSetting);
	const [isPending, startTransition] = useTransition();

	const handleSelect = (next: SeasonSetting) => {
		if (next === setting || isPending) return;
		const prev = setting;
		setSetting(next);
		startTransition(async () => {
			try {
				const result = await setSeasonAction(next);
				if ("error" in result) {
					setSetting(prev);
					toast.error(result.error);
					return;
				}
				toast.success("Сезон сайту оновлено");
				router.refresh();
			} catch (err) {
				unstable_rethrow(err);
				setSetting(prev);
				toast.error("Не вдалося змінити сезон");
			}
		});
	};

	return (
		<section className="mb-8 rounded-box border border-base-content/10 bg-base-100 p-5">
			<div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
				<h2 className="text-xl">Сезонне оформлення</h2>
				<span className="text-xs text-base-content/60">
					Зараз активно:{" "}
					<strong className="text-base-content">
						{SEASON_NAMES[activeSeason]}
					</strong>
				</span>
			</div>
			<p className="mb-4 text-sm text-base-content/65">
				Автоматично перемикається за київською датою (Зима, Весна, Літо, Осінь).
				Тут можна примусово задати сезон для всіх відвідувачів.
			</p>
			<div className="flex flex-wrap gap-2">
				{OPTIONS.map((opt) => {
					const selected = setting === opt.value;
					return (
						<button
							key={opt.value}
							type="button"
							disabled={isPending}
							onClick={() => handleSelect(opt.value)}
							aria-pressed={selected}
							className={`btn btn-sm ${
								selected
									? "btn-accent"
									: "btn-ghost border border-base-content/15"
							}`}
						>
							{opt.label}
						</button>
					);
				})}
			</div>
		</section>
	);
};
