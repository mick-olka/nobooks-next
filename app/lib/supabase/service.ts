import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/app/lib/env";
import type { Database } from "@/app/lib/types/database.types";

/**
 * Service-role Supabase client. Bypasses RLS: use it only on the server, only after
 * the caller has checked who the user is. Returns null when SUPABASE_SERVICE_ROLE_KEY
 * is not set (for example in CI).
 */
export function createServiceClient(): SupabaseClient<Database> | null {
	const key = env.SUPABASE_SERVICE_ROLE_KEY;
	if (!key) return null;
	return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, key, {
		auth: { persistSession: false, autoRefreshToken: false },
	});
}
