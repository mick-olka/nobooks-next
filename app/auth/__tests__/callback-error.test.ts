import { describe, expect, it } from "vitest";
import {
	AUTH_ERROR_PATH,
	authErrorPath,
	classifyAuthError,
	parseAuthErrorReason,
} from "@/app/auth/callback-error";

describe("classifyAuthError", () => {
	it("detects a Discord account without an email", () => {
		expect(
			classifyAuthError({
				error: "server_error",
				description: "Error getting user email from external provider",
			}),
		).toBe("no_email");
	});

	it("detects a cancelled consent screen", () => {
		expect(
			classifyAuthError({
				error: "access_denied",
				description:
					"The resource owner or authorization server denied the request",
			}),
		).toBe("access_denied");
	});

	it("treats other provider errors as provider_error", () => {
		expect(
			classifyAuthError({ error: "server_error", description: "boom" }),
		).toBe("provider_error");
	});

	it("detects a missing PKCE code verifier", () => {
		expect(
			classifyAuthError({
				exchangeError:
					"invalid request: both auth code and code verifier should be non-empty",
			}),
		).toBe("session_lost");
		expect(
			classifyAuthError({
				exchangeError: "PKCE code verifier not found in storage",
			}),
		).toBe("session_lost");
	});

	it("treats other exchange failures as exchange_failed", () => {
		expect(classifyAuthError({ exchangeError: "flow state expired" })).toBe(
			"exchange_failed",
		);
	});

	it("returns missing_code when nothing is known", () => {
		expect(classifyAuthError({})).toBe("missing_code");
	});
});

describe("authErrorPath", () => {
	it("puts the reason in the query", () => {
		expect(authErrorPath("no_email")).toBe(
			`${AUTH_ERROR_PATH}?reason=no_email`,
		);
	});
});

describe("parseAuthErrorReason", () => {
	it("accepts known reasons", () => {
		expect(parseAuthErrorReason("session_lost")).toBe("session_lost");
	});

	it("falls back to unknown for anything else", () => {
		expect(parseAuthErrorReason("<script>")).toBe("unknown");
		expect(parseAuthErrorReason(undefined)).toBe("unknown");
		expect(parseAuthErrorReason(["no_email"])).toBe("unknown");
	});
});
