// The client you created from the Server-Side Auth instructions

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { safeNextPath } from "@/app/auth";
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

	if (code) {
		const supabase = await createClient();
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		if (!error) {
			const forwardedHost = request.headers.get("x-forwarded-host"); // original origin before load balancer
			const isLocalEnv = process.env.NODE_ENV === "development";
			if (isLocalEnv) {
				// we can be sure that there is no load balancer in between, so no need to watch for X-Forwarded-Host
				return NextResponse.redirect(`${origin}${next}`);
			}
			if (forwardedHost) {
				return NextResponse.redirect(`https://${forwardedHost}${next}`);
			}
			return NextResponse.redirect(`${origin}${next}`);
		}
	}

	// return the user to an error page with instructions
	return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
