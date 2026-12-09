import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageTransitionWrapper } from "@/app/components";

export const metadata: Metadata = {
	title: "Вікі",
};

const FEATURED = [
	{
		title: "Поселення",
		text: "Міста й села сервера: де вони, хто там живе і які в них правила.",
		href: "/regions",
		image: "/photos/spawn.webp",
	},
	{
		title: "Карта",
		text: "Жива карта світу. Знайди своє поселення або сусідів.",
		href: "/map",
		image: "/images/region.png",
	},
	{
		title: "Новини",
		text: "Оновлення, івенти та все, що публікуємо в Telegram.",
		href: "/history",
		image: "/images/history.png",
	},
];

/** Decorative line icon; the card's title already names it. */
const Icon = ({ children }: { children: ReactNode }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		strokeLinecap="round"
		strokeLinejoin="round"
		className="h-6 w-6"
		aria-hidden="true"
	>
		{children}
	</svg>
);

const MORE: { title: string; text: string; href: string; icon: ReactNode }[] = [
	{
		title: "Додатки",
		text: "Голосовий чат, пивоваріння, капелюхи",
		href: "/features",
		icon: (
			<Icon>
				<path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.9l.9-5.4-3.9-3.8 5.4-.8z" />
			</Icon>
		),
	},
	{
		title: "Правила",
		text: "Що можна і чого не можна",
		href: "/rules",
		icon: (
			<Icon>
				<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
				<path d="M14 2v6h6M8 13h8M8 17h5" />
			</Icon>
		),
	},
	{
		title: "Часті питання",
		text: "Вайпи, ліцензія, контакти",
		href: "/faq",
		icon: (
			<Icon>
				<circle cx="12" cy="12" r="10" />
				<path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
			</Icon>
		),
	},
	{
		title: "Стіна слави",
		text: "Рекорди та статистика гравців",
		href: "/stats",
		icon: (
			<Icon>
				<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
				<path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
			</Icon>
		),
	},
];

export default function WikiPage() {
	return (
		<PageTransitionWrapper className="px-4 py-8 lg:py-12">
			<div className="mx-auto max-w-5xl">
				<header className="relative mb-6 overflow-hidden rounded-box">
					<Image
						src="/images/village-day.png"
						alt=""
						fill
						priority
						sizes="(min-width: 1024px) 1024px, 100vw"
						className="object-cover"
					/>
					<div className="absolute inset-0 bg-gradient-to-r from-base-300 via-base-300/80 to-base-300/10" />
					<div className="relative px-6 py-12 sm:px-10 sm:py-16">
						<h1 className="mb-2 text-4xl sm:text-5xl">Вікі</h1>
						<p className="max-w-md text-base-content/80">
							Усе про сервер в одному місці: поселення, додатки, правила і
							новини.
						</p>
					</div>
				</header>

				<ul className="mb-4 grid gap-4 md:grid-cols-3">
					{FEATURED.map((item) => (
						<li key={item.href}>
							<Link
								href={item.href}
								className="group flex h-full flex-col overflow-hidden rounded-box border border-base-content/5 bg-base-100 transition-colors hover:border-accent/40"
							>
								<div className="relative aspect-[16/9] overflow-hidden">
									<Image
										src={item.image}
										alt=""
										fill
										sizes="(min-width: 768px) 330px, 100vw"
										className="object-cover transition-transform duration-500 group-hover:scale-105"
									/>
								</div>
								<div className="p-5">
									<h2 className="mb-1 text-xl transition-colors group-hover:text-accent">
										{item.title}
									</h2>
									<p className="text-sm leading-relaxed text-base-content/70">
										{item.text}
									</p>
								</div>
							</Link>
						</li>
					))}
				</ul>

				<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					{MORE.map((item) => (
						<li key={item.href}>
							<Link
								href={item.href}
								className="group flex h-full items-start gap-3 rounded-box border border-base-content/5 bg-base-100 p-5 transition-colors hover:border-accent/40"
							>
								<span className="rounded-lg bg-accent/10 p-2 text-accent">
									{item.icon}
								</span>
								<span>
									<span className="block font-semibold transition-colors group-hover:text-accent">
										{item.title}
									</span>
									<span className="block text-sm text-base-content/60">
										{item.text}
									</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</PageTransitionWrapper>
	);
}
