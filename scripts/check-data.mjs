// Validates data/shortlist.json and data/voters.json.
// Usage: pnpm run check-data              (checks the real files)
//        pnpm run check-data -- examples  (checks the *.example.json files)
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(
	path.dirname(fileURLToPath(import.meta.url)),
	"..",
	"data",
);
const suffix = process.argv.slice(2).includes("examples")
	? ".example.json"
	: ".json";

const CATEGORY_IDS = [
	"building-of-the-year",
	"best-city",
	"best-house",
	"technical-genius",
	"best-infrastructure",
	"best-landscape",
	"weirdest-building",
	"player-of-the-year",
	"rookie-of-the-year",
	"kindest-soul",
	"dumbest-death",
	"meme-of-the-year",
	"cringe-of-the-year",
];
const STATUSES = ["upcoming", "open", "closed"];
const errors = [];
const warnings = [];

function load(name) {
	const file = path.join(root, name + suffix);
	try {
		return JSON.parse(readFileSync(file, "utf8"));
	} catch (e) {
		errors.push(`${name}${suffix}: ${e.message}`);
		return null;
	}
}

// ── shortlist ───────────────────────────────────────────────
const shortlist = load("shortlist");
if (shortlist) {
	if (shortlist.version !== 1) errors.push(`shortlist: "version" must be 1`);
	if (shortlist.voting !== undefined) {
		const { opens, closes } = shortlist.voting ?? {};
		const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/;
		for (const [k, v] of [
			["opens", opens],
			["closes", closes],
		]) {
			if (
				v !== undefined &&
				(typeof v !== "string" || !iso.test(v) || Number.isNaN(Date.parse(v)))
			)
				errors.push(
					`shortlist: voting.${k} must be a date with time and offset, e.g. "2026-12-07T00:00:00+02:00"`,
				);
		}
		if (opens && closes && Date.parse(opens) >= Date.parse(closes))
			errors.push(`shortlist: voting.opens must be before voting.closes`);
	}
	const cats = shortlist.categories ?? {};
	for (const id of Object.keys(cats)) {
		if (!CATEGORY_IDS.includes(id))
			errors.push(`shortlist: unknown category "${id}"`);
	}
	for (const id of CATEGORY_IDS) {
		const c = cats[id];
		if (!c) {
			warnings.push(`shortlist: "${id}" missing — will show as "upcoming"`);
			continue;
		}
		if (c.status !== undefined && !STATUSES.includes(c.status))
			errors.push(
				`shortlist.${id}: status must be one of ${STATUSES.join(", ")}`,
			);
		if (c.disabled !== undefined && typeof c.disabled !== "boolean")
			errors.push(`shortlist.${id}: disabled must be true or false`);
		const nominees = c.nominees ?? [];
		if (!Array.isArray(nominees)) {
			errors.push(`shortlist.${id}: nominees must be a list`);
			continue;
		}
		const seen = new Set();
		nominees.forEach((n, i) => {
			const where = `shortlist.${id}.nominees[${i}]`;
			if (!n.id || typeof n.id !== "string" || !/^[a-z0-9-]+$/.test(n.id))
				errors.push(
					`${where}: id must be lowercase latin letters, digits and dashes`,
				);
			else if (seen.has(n.id))
				errors.push(`${where}: duplicate id "${n.id}" in this category`);
			else seen.add(n.id);
			if (!n.name || typeof n.name !== "string")
				errors.push(`${where}: name is required`);
			if (
				n.authors !== undefined &&
				!(
					Array.isArray(n.authors) &&
					n.authors.every((a) => typeof a === "string")
				)
			)
				errors.push(`${where}: authors must be a list of nicknames`);
			for (const k of ["description", "image", "coords"])
				if (n[k] !== undefined && typeof n[k] !== "string")
					errors.push(`${where}: ${k} must be text`);
			if (
				n.images !== undefined &&
				!(
					Array.isArray(n.images) &&
					n.images.every((u) => typeof u === "string" && u.length > 0)
				)
			)
				errors.push(`${where}: images must be a list of URLs`);
			if (
				n.videos !== undefined &&
				!(
					Array.isArray(n.videos) &&
					n.videos.every((u) => typeof u === "string" && u.length > 0)
				)
			)
				errors.push(`${where}: videos must be a list of URLs`);
			if (n.stats !== undefined) {
				if (
					typeof n.stats !== "object" ||
					n.stats === null ||
					Array.isArray(n.stats)
				)
					errors.push(`${where}: stats must be an object`);
				else
					for (const [k, v] of Object.entries(n.stats)) {
						if (!["hours", "mined", "placed"].includes(k))
							warnings.push(`${where}: unknown stat "${k}" ignored`);
						else if (typeof v !== "number" || !Number.isFinite(v) || v < 0)
							errors.push(
								`${where}: stats.${k} must be a plain number, e.g. 94000`,
							);
					}
			}
			const extra = Object.keys(n).filter(
				(k) =>
					![
						"id",
						"name",
						"authors",
						"description",
						"image",
						"images",
						"videos",
						"coords",
						"stats",
					].includes(k),
			);
			if (extra.length)
				warnings.push(`${where}: unknown fields ignored: ${extra.join(", ")}`);
		});
		if (c.status === "open" && nominees.length === 0)
			errors.push(`shortlist.${id}: status "open" but no nominees`);
		if (c.status === "open" && nominees.length === 1 && !c.disabled)
			warnings.push(
				`shortlist.${id}: only 1 nominee — consider "disabled": true`,
			);
	}
}

// ── voters ──────────────────────────────────────────────────
const votersFile = path.join(root, `voters${suffix}`);
if (suffix === ".json" && !existsSync(votersFile)) {
	warnings.push(
		"voters.json not found: skipped. The voter list lives in the Supabase table awards_voters (see docs/awards.md).",
	);
}
const voters =
	suffix === ".json" && !existsSync(votersFile) ? null : load("voters");
if (voters) {
	if (voters.version !== 1) errors.push(`voters: "version" must be 1`);
	if (!Array.isArray(voters.voters))
		errors.push(`voters: "voters" must be a list`);
	else {
		const seen = new Set();
		voters.voters.forEach((v, i) => {
			const where = `voters[${i}]`;
			if (typeof v.discordId !== "string" || !/^\d{17,20}$/.test(v.discordId))
				errors.push(
					`${where}: discordId must be a Discord user ID as text (17–20 digits, in quotes)`,
				);
			else if (seen.has(v.discordId))
				errors.push(`${where}: duplicate discordId ${v.discordId}`);
			else seen.add(v.discordId);
			if (v.minecraftName !== undefined && typeof v.minecraftName !== "string")
				errors.push(`${where}: minecraftName must be text`);
			else if (!v.minecraftName?.trim())
				warnings.push(
					`${where}: missing minecraftName — needed to block self-voting`,
				);
		});
	}
}

for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.log(`✗ ${e}`);
if (errors.length) {
	console.log(`\n${errors.length} error(s).`);
	process.exit(1);
}
console.log(`✓ data${suffix === ".json" ? "" : " (examples)"} OK`);
