import type { User } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { getDiscordId } from "@/app/auth/discord";

const ID = "123456789012345678";

function user(identities: unknown): Pick<User, "identities"> {
	return { identities } as Pick<User, "identities">;
}

function identity(
	provider: string,
	id: string,
	data?: Record<string, unknown>,
) {
	return { provider, id, identity_data: data };
}

describe("getDiscordId", () => {
	it("returns null without identities", () => {
		expect(getDiscordId(user(undefined))).toBeNull();
		expect(getDiscordId(user([]))).toBeNull();
	});

	it("returns null with only a non-discord identity", () => {
		expect(
			getDiscordId(user([identity("github", ID, { provider_id: ID })])),
		).toBeNull();
	});

	it("prefers provider_id", () => {
		expect(
			getDiscordId(
				user([
					identity("discord", "999999999999999999", {
						provider_id: ID,
						sub: "888888888888888888",
					}),
				]),
			),
		).toBe(ID);
	});

	it("falls back to sub, then identity id", () => {
		expect(getDiscordId(user([identity("discord", "x", { sub: ID })]))).toBe(
			ID,
		);
		expect(getDiscordId(user([identity("discord", ID, {})]))).toBe(ID);
		expect(getDiscordId(user([identity("discord", ID)]))).toBe(ID);
	});

	it("returns null for non-numeric values", () => {
		expect(
			getDiscordId(
				user([identity("discord", "abc", { provider_id: "abc", sub: "12" })]),
			),
		).toBeNull();
	});

	it("ignores user_metadata", () => {
		const u = {
			identities: [],
			user_metadata: { provider_id: ID },
		} as unknown as Pick<User, "identities">;
		expect(getDiscordId(u)).toBeNull();
	});
});
