import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { IpContainer } from "@/app/components/ui";
import { constants } from "@/app/utils";

export type Platform = "java" | "bedrock";

const TABS: { platform: Platform; href: string; name: string; hint: string }[] =
	[
		{ platform: "java", href: "/start/java", name: "Java", hint: "ПК" },
		{
			platform: "bedrock",
			href: "/start/bedrock",
			name: "Bedrock",
			hint: "телефон, консоль, Windows",
		},
	];

const JAVA_FALLBACK_IP = "tunel.noboobs.world:3134";
const VOICE_GUIDE = "/wiki/voicechat";
const PLASMO_VOICE_URL = "https://modrinth.com/plugin/plasmo-voice";

const BEDROCK_VOICE_DOWNLOADS = [
	{
		name: "Windows (встановлення)",
		href: "http://cloud.noboobs.world/public.php/dav/files/nPjp6zmREBLMQBP/?accept=zip",
	},
	{
		name: "Windows (портативна)",
		href: "http://cloud.noboobs.world/public.php/dav/files/FgtgYNYnQgkjcrA/?accept=zip",
	},
	{
		name: "Linux",
		href: "http://cloud.noboobs.world/public.php/dav/files/GjYnbdrg3HFWPgy/?accept=zip",
	},
	{
		name: "Android",
		href: "http://cloud.noboobs.world/public.php/dav/files/4GbFwf5knmrsTGo/?accept=zip",
	},
];

const Step = ({
	number,
	title,
	optional,
	children,
}: {
	number: number;
	title: string;
	optional?: boolean;
	children: ReactNode;
}) => (
	<li className="flex gap-4 rounded-box border border-base-content/5 bg-base-100 p-6">
		<span
			aria-hidden="true"
			className={`font-minecraft flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${optional ? "bg-base-300 text-base-content/60" : "bg-accent text-accent-content"}`}
		>
			{number}
		</span>
		<div className="min-w-0 flex-1 space-y-3 leading-relaxed">
			<h2 className="text-xl">
				{title}
				{optional && (
					<span className="ml-2 align-middle [font-family:var(--font-body)] text-sm text-base-content/50">
						за бажанням
					</span>
				)}
			</h2>
			{children}
		</div>
	</li>
);

const linkClass = "link link-accent";

/** Joining Discord ahead of time saves a trip out of the game at step 3. */
const DiscordTip = () => (
	<p className="text-sm text-base-content/70">
		Порада: поки гра вантажиться,{" "}
		<a
			className={linkClass}
			href={constants.DISCORD_URL}
			target="_blank"
			rel="noreferrer"
		>
			зайди в наш Discord
		</a>
		. Він знадобиться на наступному кроці.
	</p>
);

export const StartGuide = ({ platform }: { platform: Platform }) => {
	const [bedrockHost, bedrockPort] = constants.BEDROCK_IP.split(":");

	return (
		<div className="mx-auto max-w-3xl">
			<h1 className="mb-2 text-3xl sm:text-4xl">Почати грати</h1>
			<p className="mb-8 text-base-content/70">
				Вхід безкоштовний. Три кроки, і ти на сервері.
			</p>

			<nav aria-label="Платформа" className="mb-6 grid grid-cols-2 gap-2">
				{TABS.map((tab) => {
					const active = tab.platform === platform;
					return (
						<Link
							key={tab.platform}
							href={tab.href}
							aria-current={active ? "page" : undefined}
							className={`rounded-box border p-4 text-center transition-colors ${active ? "border-accent bg-accent/10" : "border-base-content/10 hover:border-base-content/30"}`}
						>
							<span className="block font-semibold">{tab.name}</span>
							<span className="block text-sm text-base-content/60">
								{tab.hint}
							</span>
						</Link>
					);
				})}
			</nav>

			<ol className="space-y-4">
				{platform === "java" ? (
					<Step number={1} title="Встанови гру">
						<p>
							Потрібна Minecraft: Java Edition. Сервер приймає версії{" "}
							{constants.VERSION}.
						</p>
						<p>
							Якщо шукаєш лаунчер, бери{" "}
							<a
								className={linkClass}
								href="https://pollymc.vercel.app/downloads/"
								target="_blank"
								rel="noreferrer"
							>
								PollyMC
							</a>
							. TLauncher не радимо: його не раз звинувачували в стеженні за
							користувачами.
						</p>
					</Step>
				) : (
					<Step number={1} title="Встанови гру">
						<p>
							Підійде Minecraft на телефоні, консолі чи Windows. Сервер приймає
							версії {constants.VERSION}.
						</p>
					</Step>
				)}

				{platform === "java" ? (
					<Step number={2} title="Зайди на сервер">
						<p>Мультиплеєр → Додати сервер, і встав адресу:</p>
						<IpContainer ip={constants.JAVA_IP} />
						<p className="text-sm text-base-content/70">
							Не підключається? Спробуй запасну адресу:
						</p>
						<IpContainer ip={JAVA_FALLBACK_IP} />
						<DiscordTip />
					</Step>
				) : (
					<Step number={2} title="Зайди на сервер">
						<p>Сервери → Додати сервер, і заповни два поля:</p>
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
							<span className="w-16 text-base-content/70">Адреса</span>
							<IpContainer ip={bedrockHost} />
						</div>
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1">
							<span className="w-16 text-base-content/70">Порт</span>
							<IpContainer ip={bedrockPort} />
						</div>
						<DiscordTip />
					</Step>
				)}

				<Step number={3} title="Зареєструйся">
					<p>
						Коли зайдеш, зареєструйся у вікні або командою{" "}
						<code>/register</code>. Після цього сервер покаже тобі код із 4
						цифр. Залиш гру відкритою і зайди в наш Discord:
					</p>
					<a
						className="btn btn-primary btn-sm"
						href={constants.DISCORD_URL}
						target="_blank"
						rel="noreferrer"
					>
						Відкрити Discord
					</a>
					<p>
						У каналі{" "}
						<span className="whitespace-nowrap font-semibold">
							#🤖・реєстрація
						</span>{" "}
						надішли команду зі своїм кодом:
					</p>
					<IpContainer ip="/linkaccount code:<код>" />
					<Image
						src="/images/linkaccount-4-digits.png"
						alt="Команда /linkaccount у Discord із введеним кодом"
						width={785}
						height={129}
						className="w-full max-w-lg rounded-lg border border-base-content/10"
					/>
					<p>Після цього відкриється все.</p>
					<p className="text-sm text-base-content/70">
						Поки акаунт не прив'язаний, ти можеш тільки ходити світом. Будувати,
						ламати, відкривати скрині й двері, брати предмети і заходити в
						портали не вийде. Чат відкривається одразу після реєстрації, тож там
						можна попросити допомоги. Зате тебе ніхто не скривдить: моби не
						нападають, шкоди й голоду нема.
					</p>
				</Step>

				{platform === "java" ? (
					<Step number={4} title="Голосовий чат" optional>
						<p>
							На сервері працює{" "}
							<a
								className={linkClass}
								href={PLASMO_VOICE_URL}
								target="_blank"
								rel="noreferrer"
							>
								Plasmo Voice
							</a>
							. Потрібна версія 2.1.2 або новіша.{" "}
							<Link className={linkClass} href={VOICE_GUIDE}>
								Як встановити
							</Link>
						</p>
					</Step>
				) : (
					<Step number={4} title="Голосовий чат" optional>
						<p>
							Можна просто{" "}
							<Link className={linkClass} href="/voice">
								відкрити вебверсію
							</Link>{" "}
							або завантажити застосунок:
						</p>
						<ul className="flex flex-wrap gap-2">
							{BEDROCK_VOICE_DOWNLOADS.map((download) => (
								<li key={download.href}>
									<a className="btn btn-sm btn-outline" href={download.href}>
										{download.name}
									</a>
								</li>
							))}
						</ul>
						<p>
							<Link className={linkClass} href={VOICE_GUIDE}>
								Як підключитися
							</Link>
						</p>
					</Step>
				)}
			</ol>

			<p className="mt-8 text-center text-base-content/70">
				Щось не виходить або змінив нік? Пиши адміністрації в{" "}
				<a
					className={linkClass}
					href={constants.DISCORD_URL}
					target="_blank"
					rel="noreferrer"
				>
					Discord
				</a>
				.
			</p>
		</div>
	);
};
