// The client you created from the Server-Side Auth instructions

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { safeNextPath } from "@/app/auth";
import { authErrorPath, classifyAuthError } from "@/app/auth/callback-error";
import { createClient } from "@/app/utils/supabase/server";

export async function GET(request: Request) {
	const { searchParams, origin } = new URL(request.url);
	const code = searchParams.get("code");
	// Return path: `?next=` or the `auth_next` cookie set by signInWithDiscordTo.
	// safeNextPath only allows same-site relative paths (no open redirect).
	const cookieStore = await cookies();
	const next = safeNextPath(
		searchParams.get("next") ?? cookieStore.get("auth_next")?.value,
		"/profile",
	);
	cookieStore.delete("auth_next");

	// Supabase / Discord report a failure as ?error=&error_code=&error_description=
	const providerError = searchParams.get("error");
	const description = searchParams.get("error_description");
	let exchangeError: string | null = null;

	if (code && !providerError) {
		const supabase = await createClient();
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		if (!error)
			return NextResponse.redirect(`${baseUrl(request, origin)}${next}`);
		exchangeError = error.message;
	}

	const reason = classifyAuthError({
		error: providerError,
		description,
		exchangeError,
	});
	console.error("[auth/callback] login failed", {
		reason,
		error: providerError,
		errorCode: searchParams.get("error_code"),
		description,
		exchangeError,
		hasCode: Boolean(code),
		hasVerifierCookie: cookieStore
			.getAll()
			.some((c) => c.name.endsWith("-code-verifier")),
		userAgent: request.headers.get("user-agent"),
	});

	// return the user to an error page with instructions
	return NextResponse.redirect(
		`${baseUrl(request, origin)}${authErrorPath(reason)}`,
	);
}

/** Public origin: behind the reverse proxy, `origin` is the container address. */
function baseUrl(request: Request, origin: string): string {
	// In development there is no load balancer, so X-Forwarded-Host is not used.
	if (process.env.NODE_ENV === "development") return origin;
	const forwardedHost = request.headers.get("x-forwarded-host"); // original origin before load balancer
	return forwardedHost ? `https://${forwardedHost}` : origin;
}
