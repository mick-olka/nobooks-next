import { describe, expect, it } from "vitest";
import { parseFaq } from "@/app/faq/parse";

describe("parseFaq", () => {
	it("splits id, question and answer and drops heading marks and emoji", () => {
		const file = "wipe |\n\n# ❓ Коли вайп? |\n\n💬 Ніколи.\n";
		expect(parseFaq([file])).toEqual([
			{ id: "wipe", question: "Коли вайп?", answer: "Ніколи." },
		]);
	});

	it("keeps a pipe inside the answer", () => {
		const file = "a | # Q | one | two";
		expect(parseFaq([file])[0].answer).toBe("one | two");
	});

	it("skips files without a question and answer", () => {
		expect(parseFaq(["just text", "id | # Q"])).toEqual([]);
	});
});
