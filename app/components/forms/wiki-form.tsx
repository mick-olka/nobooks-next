"use client";

import { useState } from "react";
import { parseEditorList } from "@/app/auth/page-access";
import { SafeMarkdown } from "@/app/components/ui";
import {
	type WikiPage,
	type WikiPageFormData,
	WikiPageType,
} from "@/app/types";

export const WikiPageForm = ({
	handleSubmitAction,
	pageData,
}: {
	handleSubmitAction: (formData: WikiPageFormData) => void;
	pageData: WikiPage;
}) => {
	const [content, setContent] = useState(pageData.content);
	const [title, setTitle] = useState(pageData.title);
	const [urlName, setUrlName] = useState(pageData.url_name);
	const [editors, setEditors] = useState((pageData.editors ?? []).join("\n"));
	const isRegion = pageData.type === WikiPageType.REGION;

	const handleSubmit = () => {
		handleSubmitAction({
			title,
			content,
			id: pageData.id,
			userId: pageData.last_modified_by,
			url_name: urlName,
			type: pageData.type,
			...(isRegion && { editors: parseEditorList(editors) }),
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

			{isRegion && (
				<label className="flex max-w-xs flex-col gap-1">
					<span>Редактори</span>
					<textarea
						name="editors"
						value={editors}
						onChange={(e) => setEditors(e.target.value)}
						placeholder="Нік у Minecraft, по одному в рядку"
						className="textarea textarea-bordered min-h-20"
					/>
					<span className="text-sm text-base-content/70">
						Ці гравці зможуть міняти назву й текст сторінки.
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

			<button className="btn btn-primary" type="button" onClick={handleSubmit}>
				Зберегти
			</button>
		</div>
	);
};
