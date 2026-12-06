const BASE = "http://n.invalid";

/** Returns `value` if it is a same-site relative path, else `fallback`. Blocks open redirects. */
export function safeNextPath(value: unknown, fallback = "/profile"): string {
	if (typeof value !== "string") return fallback;
	if (value.length === 0 || value.length > 200) return fallback;
	if (!value.startsWith("/") || value.startsWith("//")) return fallback;
	if (value.includes("\\")) return fallback;
	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i);
		if (code < 32 || code === 127) return fallback;
	}
	try {
		if (new URL(value, BASE).origin !== BASE) return fallback;
	} catch {
		return fallback;
	}
	return value;
}
