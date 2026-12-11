import { describe, expect, it } from "vitest";
import { formatNewsDate } from "@/app/utils/format-date";

describe("formatNewsDate", () => {
	it("drops the leading zero and the trailing р.", () => {
		expect(formatNewsDate("2026-12-05T12:00:00+02:00")).toBe("5 грудня 2026");
	});
});
