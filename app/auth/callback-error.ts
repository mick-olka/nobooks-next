/**
 * Classifies OAuth callback failures into a short, fixed set of reasons.
 * Only the reason goes into the error page URL; the raw provider text is logged
 * on the server and never reflected back to the browser.
 */

export const AUTH_ERROR_PATH = "/auth/auth-code-error";

export const AUTH_ERROR_REASONS = [
	"no_email",
	"access_denied",
	"provider_error",
	"session_lost",
	"exchange_failed",
	"missing_code",
	"unknown",
] as const;

export type AuthErrorReason = (typeof AUTH_ERROR_REASONS)[number];

export interface AuthErrorInput {
	/** `error` query param from Supabase / Discord. */
	error?: string | null;
	/** `error_description` query param. */
	description?: string | null;
	/** Message of the error that `exchangeCodeForSession` returned. */
	exchangeError?: string | null;
}

export function classifyAuthError(input: AuthErrorInput): AuthErrorReason {
	const description = (input.description ?? "").toLowerCase();
	if (input.error) {
		if (description.includes("email")) return "no_email";
		if (input.error === "access_denied") return "access_denied";
		return "provider_error";
	}
	if (input.exchangeError) {
		const msg = input.exchangeError.toLowerCase();
		if (msg.includes("code verifier") || msg.includes("code_verifier")) {
			return "session_lost";
		}
		return "exchange_failed";
	}
	return "missing_code";
}

export function authErrorPath(reason: AuthErrorReason): string {
	return `${AUTH_ERROR_PATH}?reason=${reason}`;
}

export function parseAuthErrorReason(value: unknown): AuthErrorReason {
	return typeof value === "string" &&
		(AUTH_ERROR_REASONS as readonly string[]).includes(value)
		? (value as AuthErrorReason)
		: "unknown";
}
