import type { Metadata } from "next";
import Link from "next/link";
import {
	type AuthErrorReason,
	parseAuthErrorReason,
} from "@/app/auth/callback-error";

export const metadata: Metadata = {
	title: "Помилка входу",
	robots: { index: false },
};

const MESSAGES: Record<AuthErrorReason, { title: string; hint: string }> = {
	no_email: {
		title: "Discord не передав вашу пошту",
		hint: "Для входу Discord-акаунт має мати підтверджену електронну пошту. Відкрийте Discord → Налаштування → Мій акаунт, додайте або підтвердьте пошту й спробуйте ще раз.",
	},
	access_denied: {
		title: "Вхід скасовано",
		hint: "Ви не дали дозвіл у вікні Discord. Натисніть «Авторизувати», щоб увійти.",
	},
	provider_error: {
		title: "Discord повернув помилку",
		hint: "Спробуйте ще раз за кілька хвилин. Якщо помилка повторюється — напишіть адміністрації.",
	},
	session_lost: {
		title: "Браузер загубив сесію входу",
		hint: "Почніть і завершіть вхід в одному браузері (не у вбудованому браузері застосунку Discord). Дозвольте cookies для цього сайту й вимкніть блокувальники, які їх видаляють.",
	},
	exchange_failed: {
		title: "Сесія входу застаріла",
		hint: "Посилання для входу вже використане або прострочене. Спробуйте увійти ще раз.",
	},
	missing_code: {
		title: "Не вдалося увійти",
		hint: "Сторінку відкрито без даних від Discord. Почніть вхід зі сторінки входу.",
	},
	unknown: {
		title: "Не вдалося увійти",
		hint: "Спробуйте ще раз. Якщо помилка повторюється — напишіть адміністрації.",
	},
};

export default async function AuthCodeErrorPage({
	searchParams,
}: {
	searchParams: Promise<{ reason?: string | string[] }>;
}) {
	const reason = parseAuthErrorReason((await searchParams).reason);
	const { title, hint } = MESSAGES[reason];

	return (
		<div className="min-h-screen flex items-center justify-center p-4">
			<div className="p-8 bg-base-100 rounded-lg shadow-md w-full max-w-md space-y-4 text-center">
				<h1 className="text-2xl font-bold">{title}</h1>
				<p className="opacity-80">{hint}</p>
				<p className="text-xs opacity-50">Код: {reason}</p>
				<Link href="/login" className="btn btn-primary w-full">
					Спробувати ще раз
				</Link>
			</div>
		</div>
	);
}
