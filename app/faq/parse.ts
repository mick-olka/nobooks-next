export type FaqItem = { id: string; question: string; answer: string };

const LEADING_DECOR = /^[\s#❓💬]+/u;

/**
 * Each FAQ file is "id | # question | answer". Parsed on the server so the
 * page arrives with its questions already in place.
 */
export function parseFaq(files: string[]): FaqItem[] {
	return files.flatMap((content) => {
		const [id, question, ...rest] = content.split("|");
		if (!id?.trim() || !question || rest.length === 0) return [];
		return [
			{
				id: id.trim(),
				question: question.replace(LEADING_DECOR, "").trim(),
				answer: rest.join("|").replace(LEADING_DECOR, "").trim(),
			},
		];
	});
}
