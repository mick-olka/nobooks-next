import { describe, expect, it } from "vitest";
import {
	isPageEditor,
	pageAccess,
	parseEditorList,
} from "@/app/auth/page-access";
import { UserRole, WikiPageType } from "@/app/types";

const town = { type: WikiPageType.REGION, editors: ["Shurachmur", "enwoody"] };

describe("parseEditorList", () => {
	it("splits on commas and new lines, trims and drops duplicates", () => {
		expect(parseEditorList(" Shurachmur, enwoody\nSHURACHMUR,, \n")).toEqual([
			"Shurachmur",
			"enwoody",
		]);
	});

	it("returns an empty list for blank input", () => {
		expect(parseEditorList("  ")).toEqual([]);
	});
});

describe("isPageEditor", () => {
	it("matches the nickname regardless of case", () => {
		expect(isPageEditor(town, "shurachmur")).toBe(true);
	});

	it("rejects other players and signed-out visitors", () => {
		expect(isPageEditor(town, "Anfox")).toBe(false);
		expect(isPageEditor(town, null)).toBe(false);
	});

	it("only gives owners to settlements", () => {
		expect(
			isPageEditor({ type: WikiPageType.WIKI, editors: ["Anfox"] }, "Anfox"),
		).toBe(false);
	});

	it("handles pages saved before the editors column existed", () => {
		expect(isPageEditor({ type: WikiPageType.REGION }, "Anfox")).toBe(false);
	});
});

describe("pageAccess", () => {
	it("gives admins and moderators full access to any page", () => {
		expect(pageAccess(town, UserRole.ADMIN, null)).toBe("full");
		expect(
			pageAccess({ type: WikiPageType.HISTORY }, UserRole.MODERATOR, null),
		).toBe("full");
	});

	it("gives listed players owner access and everyone else none", () => {
		expect(pageAccess(town, UserRole.USER, "enwoody")).toBe("owner");
		expect(pageAccess(town, UserRole.USER, "Anfox")).toBeNull();
		expect(pageAccess(town, null, null)).toBeNull();
	});
});
