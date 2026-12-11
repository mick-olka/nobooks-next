"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import {
	canHaveOwners,
	editorDisplayName,
	parseEditorList,
} from "@/app/auth/page-access";
import { SafeMarkdown } from "@/app/components/ui";
import type { WikiPage, WikiPageFormData } from "@/app/types";

function isRedirectError(err: unknown): boolean {
	return (
		typeof err === "object" &&
		err !== null &&
		"digest" in err &&
		typeof (err as { digest?: unknown }).digest === "string" &&
		(err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
	);
}

export const WikiPageForm = ({
	handleSubmitAction,
	pageData,
	canEditEditors = false,
}: {
	handleSubmitAction: (formData: WikiPageFormData) => void | Promise<void>;
	pageData: WikiPage;
	canEditEditors?: boolean;
}) => {
	const [content, setContent] = useState(pageData.content);
	const [title, setTitle] = useState(pageData.title);
	const [urlName, setUrlName] = useState(pageData.url_name);
	const [editors, setEditors] = useState(
		(pageData.editors ?? []).map(editorDisplayName).join("\n"),
	);
	const [pending, startTransition] = useTransition();
	const showEditors = canEditEditors && canHaveOwners(pageData.type);

	const handleSubmit = () => {
		startTransition(async () => {
			try {
				await handleSubmitAction({
					title,
					content,
					id: pageData.id,
					userId: pageData.last_modified_by,
					url_name: urlName,
					type: pageData.type,
					...(showEditors && { editors: parseEditorList(editors) }),
				});
			} catch (err) {
				if (isRedirectError(err)) throw err;
				toast.error(
					err instanceof Error ? err.message : "Не вдалося зберегти сторінку",
				);
			}
		});
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="flex gap-12">
				<div>
					<label htmlFor="title">Заголовок</label>
					<input
						type="text"
						name="title"
						placeholder="Назва"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						className="input input-bordered w-full max-w-xs"
					/>
				</div>
				<div>
					<label htmlFor="url_name">URL назва</label>
					<input
						type="text"
						name="url_name"
						placeholder="URL назва"
						value={urlName}
						onChange={(e) => setUrlName(e.target.value)}
						className="input input-bordered w-full max-w-xs"
					/>
				</div>
			</div>

			{showEditors && (
				<label className="flex max-w-xs flex-col gap-1">
					<span>Редактори</span>
					<textarea
						name="editors"
						value={editors}
						onChange={(e) => setEditors(e.target.value)}
						placeholder="Нік у Minecraft (або Discord ID), по одному в рядку"
						className="textarea textarea-bordered min-h-20"
					/>
					<span className="text-sm text-base-content/70">
						Ці гравці зможуть міняти назву й текст сторінки (прив'язуються за
						UUID і Discord ID).
					</span>
				</label>
			)}

			<div className="flex flex-col md:flex-row gap-4 h-full">
				<textarea
					className="min-h-[300px] p-2 border rounded w-full md:w-1/2"
					value={content}
					onChange={(e) => setContent(e.target.value)}
					placeholder="Enter markdown content..."
				/>
				<div className="border rounded p-4 overflow-y-auto w-full md:w-1/2">
					<div className="markdown editor">
						<SafeMarkdown>{content}</SafeMarkdown>
					</div>
				</div>
			</div>

			<button
				className="btn btn-primary"
				type="button"
				disabled={pending}
				onClick={handleSubmit}
			>
				{pending ? "Зберігаю…" : "Зберегти"}
			</button>
		</div>
	);
};
