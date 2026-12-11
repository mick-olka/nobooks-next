import { describe, expect, it } from "vitest";
import {
	getDateSeason,
	parseSeasonSetting,
	resolveSeason,
} from "@/app/lib/season";

describe("season helpers", () => {
	it("maps Kyiv months to all four seasons", () => {
		expect(getDateSeason(new Date("2026-12-15T12:00:00Z"))).toBe("winter");
		expect(getDateSeason(new Date("2026-01-10T12:00:00Z"))).toBe("winter");
		expect(getDateSeason(new Date("2026-02-20T12:00:00Z"))).toBe("winter");
		expect(getDateSeason(new Date("2026-03-05T12:00:00Z"))).toBe("spring");
		expect(getDateSeason(new Date("2026-05-25T12:00:00Z"))).toBe("spring");
		expect(getDateSeason(new Date("2026-07-15T12:00:00Z"))).toBe("summer");
		expect(getDateSeason(new Date("2026-08-30T12:00:00Z"))).toBe("summer");
		expect(getDateSeason(new Date("2026-09-10T12:00:00Z"))).toBe("autumn");
		expect(getDateSeason(new Date("2026-11-20T12:00:00Z"))).toBe("autumn");
	});

	it("parses valid season settings and rejects unknown values", () => {
		expect(parseSeasonSetting("winter")).toBe("winter");
		expect(parseSeasonSetting(" SPRING ")).toBe("spring");
		expect(parseSeasonSetting("summer")).toBe("summer");
		expect(parseSeasonSetting("autumn")).toBe("autumn");
		expect(parseSeasonSetting("auto")).toBe("auto");
		expect(parseSeasonSetting("default")).toBe("default");
		expect(parseSeasonSetting("invalid")).toBeNull();
		expect(parseSeasonSetting("")).toBeNull();
	});

	it("resolves explicit overrides over date season", () => {
		const july = new Date("2026-07-15T12:00:00Z");
		expect(resolveSeason("auto", july)).toBe("summer");
		expect(resolveSeason("winter", july)).toBe("winter");
		expect(resolveSeason("autumn", july)).toBe("autumn");
		expect(resolveSeason("default", july)).toBe("default");
	});
});
