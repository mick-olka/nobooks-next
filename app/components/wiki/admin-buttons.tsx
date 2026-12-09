"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { deleteWikiPageAction } from "@/app/actions/wiki";

/** Edit control, plus delete for admins and moderators (not for settlement owners). */
export const AdminButtons = ({
	id,
	canDelete = true,
}: {
	id: string;
	canDelete?: boolean;
}) => {
	const router = useRouter();
	const deleteWikiPage = async () => {
		if (!confirm("Видалити цю сторінку? Це не можна скасувати.")) {
			return;
		}
		const error = await deleteWikiPageAction(id);
		if (!error) {
			router.push("/");
		} else {
			toast.error("Не вдалося видалити сторінку");
		}
	};
	return (
		<div className="flex gap-2">
			<Link href={`/wiki/${id}/edit`} className="btn btn-xs btn-outline">
				Редагувати
			</Link>
			{canDelete && (
				<button
					onClick={deleteWikiPage}
					className="btn btn-xs btn-outline btn-error"
					type="button"
				>
					Видалити
				</button>
			)}
		</div>
	);
};
