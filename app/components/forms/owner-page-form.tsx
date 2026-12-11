"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { SafeMarkdown } from "@/app/components/ui";
import type { ActionError } from "@/app/lib/errors";
import type { WikiPage } from "@/app/types";

type OwnerEdit = { url_name: string; title: string; content: string };

/** Title and text only: what a settlement's owner may change on their page. */
export const OwnerPageForm = ({
	pageData,
	handleSubmitAction,
}: {
	pageData: WikiPage;
	handleSubmitAction: (input: OwnerEdit) => Promise<ActionError | undefined>;
}) => {
	const [title, setTitle] = useState(pageData.title);
	const [content, setContent] = useState(pageData.content);
	const [pending, startTransition] = useTransition();

	const save = () =>
		startTransition(async () => {
			try {
				const result = await handleSubmitAction({
					url_name: pageData.url_name,
					title,
					content,
				});
				if (result) toast.error(result.error);
			} catch (err) {
				unstable_rethrow(err);
				toast.error("Не вдалося зберегти сторінку");
			}
		});

	return (
		<div className="flex flex-col gap-4">
			<label className="flex max-w-md flex-col gap-1">
				<span>Назва поселення</span>
				<input
					type="text"
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					className="input input-bordered"
				/>
			</label>

			<div className="flex flex-col gap-4 md:flex-row">
				<textarea
					aria-label="Текст сторінки"
					className="min-h-[300px] w-full rounded border p-2 md:w-1/2"
					value={content}
					onChange={(e) => setContent(e.target.value)}
					placeholder="Текст у Markdown"
				/>
				<div className="w-full overflow-y-auto rounded border p-4 md:w-1/2">
					<div className="markdown editor">
						<SafeMarkdown>{content}</SafeMarkdown>
					</div>
				</div>
			</div>

			<p className="text-sm text-base-content/70">
				Підтримується Markdown: **жирний**, ## заголовок, - список,
				[посилання](https://…).
			</p>

			<button
				className="btn btn-primary self-start"
				type="button"
				onClick={save}
				disabled={pending || !title.trim()}
			>
				{pending ? "Зберігаю…" : "Зберегти"}
			</button>
		</div>
	);
};
