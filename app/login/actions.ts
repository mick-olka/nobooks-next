"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeNextPath } from "@/app/auth";
import { createClient } from "@/app/utils/supabase/server";

export const logout = async () => {
	const supabase = await createClient();
	await supabase.auth.signOut();
	redirect("/login");
};

async function discordAuthUrl(): Promise<string | null> {
	const supabase = await createClient();
	const { data, error } = await supabase.auth.signInWithOAuth({
		provider: "discord",
		options: {
			redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
		},
	});
	if (error) {
		console.error("Error signing in with Discord", error);
		return null;
	}
	return data?.url ?? null;
}

const AUTH_NEXT_COOKIE = "auth_next";

export const signInWithDiscord = async () => {
	// A stale return path from an abandoned /awards login must not apply here.
	(await cookies()).delete(AUTH_NEXT_COOKIE);
	const url = await discordAuthUrl();
	if (url) redirect(url);
};

/**
 * Starts Discord login and returns the OAuth URL; the client navigates to it.
 * The return path goes in the `auth_next` cookie (read by /auth/callback), so the
 * Supabase redirect allow-list needs no change.
 */
export const signInWithDiscordTo = async (
	next: string,
): Promise<string | null> => {
	const cookieStore = await cookies();
	cookieStore.set(AUTH_NEXT_COOKIE, safeNextPath(next, "/profile"), {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		path: "/",
		maxAge: 600,
	});
	return discordAuthUrl();
};
