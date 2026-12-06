import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/app/auth/safe-next";

describe("safeNextPath", () => {
	it("keeps same-site relative paths", () => {
		expect(safeNextPath("/awards")).toBe("/awards");
		expect(safeNextPath("/awards?x=1#y")).toBe("/awards?x=1#y");
	});

	it("falls back for non-strings and empty values", () => {
		for (const v of [undefined, null, 42, ""]) {
			expect(safeNextPath(v)).toBe("/profile");
		}
	});

	it("blocks open redirects", () => {
		for (const v of [
			"awards",
			"//evil.com",
			"/\\evil.com",
			"https://evil.com",
			"@evil.com",
			"/a\nb",
			`/${"a".repeat(200)}`,
		]) {
			expect(safeNextPath(v)).toBe("/profile");
		}
	});

	it("uses a custom fallback", () => {
		expect(safeNextPath("//evil.com", "/")).toBe("/");
	});
});
