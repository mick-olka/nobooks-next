const POINTS = [
	{
		title: "Невеликий сервер, де тебе приймуть",
		text: "Нас небагато, тож новачка помітять і допоможуть влитися. Говори як звик: українською, суржиком чи як розмовляв усе життя.",
	},
	{
		title: "Не РП",
		text: "Ролей і обов'язкових подій нема. Можеш будувати сам, а можеш перебратися в місто до інших.",
	},
	{
		title: "Будівлі залишаються",
		text: "У «Новій ері» зібрані всі будівлі з 5 сезону, тобто майже за 2 роки. Світ більше не вайпається, тож усе збудоване лишається на місці.",
	},
];

export const HomePitch = () => (
	<section id="pitch" className="mx-auto max-w-5xl px-4 py-12">
		<h2 className="mb-6 text-2xl sm:text-3xl">Чому no boobs</h2>
		<div className="grid gap-4 md:grid-cols-3">
			{POINTS.map((point) => (
				<article
					key={point.title}
					className="rounded-box border border-base-content/5 bg-base-100 p-6"
				>
					<h3 className="mb-2 text-lg font-semibold">{point.title}</h3>
					<p className="leading-relaxed text-base-content/80">{point.text}</p>
				</article>
			))}
		</div>
		<p className="mt-4 rounded-box border border-warning/30 bg-warning/10 p-4 leading-relaxed">
			У нас вільно говорять, матюкаються і стібуться один з одного. Якщо тобі
			таке не до душі, цей сервер, мабуть, не для тебе.
		</p>
	</section>
);
