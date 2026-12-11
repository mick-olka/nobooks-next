import { describe, expect, it } from "vitest";
import {
	canHaveOwners,
	editorDisplayName,
	findVoterDiscordId,
	formatEditorEntry,
	isPageEditor,
	pageAccess,
	parseEditorEntry,
	parseEditorList,
	upgradeEditorWithDiscordId,
} from "@/app/auth/page-access";
import { UserRole, WikiPageType } from "@/app/types";

const SHURA_DISCORD = "123456789012345678";
const SHURA_UUID = "746b13e3-f30f-3b31-85f4-ff16e57d91ab";
const ENWOODY_UUID = "11111111-2222-3333-8444-555555555555";

const town = {
	type: WikiPageType.REGION,
	editors: [
		`discord:${SHURA_DISCORD}|uuid:${SHURA_UUID}|Shurachmur`,
		`uuid:${ENWOODY_UUID}|enwoody`,
	],
};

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

describe("parseEditorEntry / formatEditorEntry / editorDisplayName", () => {
	it("round-trips structured discord + uuid + name entries", () => {
		const raw = formatEditorEntry({
			discordId: SHURA_DISCORD,
			uuid: SHURA_UUID.toUpperCase(),
			name: "Shurachmur",
		});
		expect(raw).toBe(`discord:${SHURA_DISCORD}|uuid:${SHURA_UUID}|Shurachmur`);
		expect(parseEditorEntry(raw)).toEqual({
			discordId: SHURA_DISCORD,
			uuid: SHURA_UUID,
			name: "Shurachmur",
		});
		expect(editorDisplayName(raw)).toBe("Shurachmur");
	});

	it("handles legacy plain nickname entries for display only", () => {
		expect(editorDisplayName("Shurachmur")).toBe("Shurachmur");
		expect(parseEditorEntry("Shurachmur")).toEqual({ name: "Shurachmur" });
	});
});

describe("isPageEditor", () => {
	it("matches bound editors by immutable Discord ID even if UUID changed", () => {
		expect(
			isPageEditor(town, {
				discordId: SHURA_DISCORD,
				uuid: "99999999-9999-3999-8999-999999999999",
			}),
		).toBe(true);
	});

	it("rejects someone else who took the old UUID when a Discord ID is bound", () => {
		expect(
			isPageEditor(town, {
				discordId: "999999999999999999",
				uuid: SHURA_UUID,
			}),
		).toBe(false);
	});

	it("matches UUID-only entries case-insensitively", () => {
		expect(
			isPageEditor(town, {
				discordId: "222222222222222222",
				uuid: ENWOODY_UUID.toUpperCase(),
			}),
		).toBe(true);
	});

	it("never grants access for legacy raw-nickname-only entries", () => {
		expect(
			isPageEditor(
				{ type: WikiPageType.REGION, editors: ["Anfox"] },
				{ discordId: "333333333333333333", uuid: SHURA_UUID },
			),
		).toBe(false);
	});

	it("only gives owners to settlements", () => {
		expect(canHaveOwners(WikiPageType.REGION)).toBe(true);
		expect(canHaveOwners(WikiPageType.WIKI)).toBe(false);
		expect(
			isPageEditor(
				{ type: WikiPageType.WIKI, editors: town.editors },
				{ discordId: SHURA_DISCORD, uuid: SHURA_UUID },
			),
		).toBe(false);
	});

	it("handles pages without editors or signed-out viewers", () => {
		expect(
			isPageEditor(
				{ type: WikiPageType.REGION },
				{ discordId: SHURA_DISCORD, uuid: SHURA_UUID },
			),
		).toBe(false);
		expect(isPageEditor(town, null)).toBe(false);
	});
});

describe("upgradeEditorWithDiscordId", () => {
	it("binds Discord ID onto a matching UUID-only entry", () => {
		const upgraded = upgradeEditorWithDiscordId(town.editors, {
			discordId: "222222222222222222",
			uuid: ENWOODY_UUID,
			name: "enwoody",
		});
		expect(upgraded).toEqual([
			`discord:${SHURA_DISCORD}|uuid:${SHURA_UUID}|Shurachmur`,
			`discord:222222222222222222|uuid:${ENWOODY_UUID}|enwoody`,
		]);
	});

	it("returns null if the entry already has a Discord ID", () => {
		expect(
			upgradeEditorWithDiscordId(town.editors, {
				discordId: SHURA_DISCORD,
				uuid: SHURA_UUID,
			}),
		).toBeNull();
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
		expect(
			pageAccess(town, UserRole.USER, {
				discordId: SHURA_DISCORD,
				uuid: null,
			}),
		).toBe("owner");
		expect(
			pageAccess(town, UserRole.USER, {
				discordId: "999999999999999999",
				uuid: null,
			}),
		).toBeNull();
		expect(pageAccess(town, null, null)).toBeNull();
	});
});

describe("findVoterDiscordId", () => {
	const voters = [
		{ discord_id: "111111111111111111", minecraft_name: "EgoXVirsum" },
		{ discord_id: "222222222222222222", minecraft_name: "Ego_Virsum" },
		{ discord_id: "333333333333333333", minecraft_name: "Shurachmur" },
		{ discord_id: "444444444444444444", minecraft_name: null },
	];

	it("matches the exact name, ignoring case", () => {
		expect(findVoterDiscordId(voters, "shurachmur")).toBe("333333333333333333");
		expect(findVoterDiscordId(voters, "Ego_Virsum")).toBe("222222222222222222");
	});

	it("treats _ and % as plain characters, not wildcards", () => {
		expect(findVoterDiscordId(voters, "Ego%")).toBeUndefined();
		const withoutExact = voters.filter(
			(v) => v.minecraft_name !== "Ego_Virsum",
		);
		expect(findVoterDiscordId(withoutExact, "Ego_Virsum")).toBeUndefined();
	});

	it("returns nothing when the name is not unique", () => {
		const twice = [
			...voters,
			{ discord_id: "555555555555555555", minecraft_name: "SHURACHMUR" },
		];
		expect(findVoterDiscordId(twice, "Shurachmur")).toBeUndefined();
	});
});
