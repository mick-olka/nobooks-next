# Awards 2026 Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add the finished «Нагороди но бубс 2026» voting page to the site at `/awards`. Connect it to the existing Discord login (Supabase). Store votes in Supabase. Enforce all voting rules on the server. Add a home-page banner and an admin-only results page.

**Spec:** The handoff folder `C:\Users\Srenik\Documents\web-projects\noboobs-awards-2026` (read-only — never modify it). Read its `AGENTS.md` (strict rules), `INTEGRATION.md` and `DATA-FORMAT.md`. The owner's decisions below override the handoff where they differ.

**Owner decisions (2026-12-06):**
1. The GitHub repo is public. The voter list (`data/voters.json`, 53 Discord IDs + nicknames) must NOT go into git. It lives in a Supabase table `awards_voters`. A local, git-ignored seed SQL file is generated from `data/voters.json`; the owner runs it once in the Supabase SQL editor.
2. Votes live in a Supabase table `awards_votes`. RLS is on with no policies. Only the server reads and writes, with `SUPABASE_SERVICE_ROLE_KEY` (already set in production).
3. Keep the handoff paths: root `features/awards/` and root `data/` (so future data files from the handoff author drop in unchanged).
4. Add an admin page `/awards/results` for the `admin` and `moderator` roles. Also add a SQL view `awards_results`.

**Architecture:** The handoff UI stays in root `features/awards/` and talks to the server only through `features/awards/backend.ts`. That file calls Server Actions in `app/actions/awards.ts`. The actions resolve the Supabase session, read the Discord ID from `user.identities`, look the voter up in `awards_voters` with a service-role client, run pure rule checks from `app/lib/awards/vote-rules.ts`, and write through a DAL in `app/lib/data/awards.ts`.

**Tech Stack:** Next.js 16.1 (App Router), React 19, TypeScript strict, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Tailwind v4 + daisyUI 5, Biome, Vitest + RTL, pnpm.

## Global Constraints

- **pnpm** only. **Biome** formats and lints (tabs, double quotes). Before each commit run `pnpm exec biome check --write <changed files>`. The root `data/` folder is excluded from Biome (Task 1 adds the exclusion) so handoff JSON drops in byte-for-byte.
- `pnpm typecheck`, `pnpm test`, `pnpm exec biome check .` and `pnpm build` must pass at every commit. CI builds with no `SUPABASE_SERVICE_ROLE_KEY` and a dummy Supabase URL, so code must not fail at build time when the key is absent.
- **Do not change:** category ids (`building-of-the-year`, …), nominee ids, nominee names, descriptions, media and coords in `data/shortlist.json`, and the Ukrainian UI text in `features/awards/` (removing dev-only tooling is allowed). The censored text and the `█` characters in `shortlist.json` are intentional.
- **Privacy:** `data/voters.json` is never committed (git-ignored). No module that the client bundle imports may import `data/voters.json`. The browser only ever gets the logged-in user's own `minecraftName`.
- **Discord ID source:** take it from `user.identities` (the identity with `provider === "discord"`), never from `user.user_metadata` (a user can edit their own `user_metadata` through `supabase.auth.updateUser`).
- **Server rules** (every vote write, checked in this order):
  1. Logged in → else `"Потрібно увійти"`
  2. Discord ID is in `awards_voters` → else `"Тебе немає в списку виборців"`
  3. `votingPhase(new Date())` from `features/awards/data.ts` is `"open"` on the server clock → `"before"` gives `"Голосування ще не почалося"`, `"after"` gives `"Голосування завершено"`
  4. Category exists in `CATEGORIES`, `status === "open"`, not `disabled` → else `"Ця номінація закрита для голосування"`
  5. Nominee id is in that category's own `nominees` → else `"Такого номінанта немає в цій номінації"`
  6. Not a self-vote (`isSelfNominee()` with the voter's `minecraft_name` from `awards_voters`) → else `"Не можна голосувати за себе"`
  7. One vote per (discord_id, category_id); a new vote replaces the old one.
  Clearing a vote applies rules 1–4. Any database or configuration failure gives `"Не вдалося зберегти голос. Спробуй ще раз."` and logs the cause with `console.error`.
- **Server Actions return results, they do not throw, for expected failures:** `{ ok: true } | { ok: false; error: string }`. Next.js hides thrown error messages in production, so the Ukrainian text must travel in the return value. `backend.ts` converts `ok: false` into `throw new Error(error)` for the UI.
- Voting window comes from `data/shortlist.json`: `2026-12-07T00:00:00+02:00` to `2026-12-14T23:59:59+02:00`.
- Commit messages use conventional prefixes (`feat:`, `fix:`, `chore:`, `docs:`, `test:`) and end with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Work on branch `feat/awards-2026` in `C:\Users\Srenik\Documents\web-projects\no-books-next`. Do not push.

---

### Task 1: Import the handoff UI and data, remove dev tooling, fix the privacy leak

**Files:**
- Create (copy from handoff): `features/awards/AwardsBanner.tsx`, `AwardsPage.tsx`, `CategoryCard.tsx`, `NomineeCard.tsx`, `backend.ts`, `data.ts`, `self-vote.ts`, `types.ts`; `app/awards/page.tsx`; `data/shortlist.json`, `data/shortlist.example.json`, `data/voters.example.json`; `public/nominees/*`, `public/heads/*`; `scripts/check-data.mjs`
- Do NOT copy: `features/awards/mock-backend.ts`, `features/awards/demo-fixtures.ts`, `features/awards/DevToolbar.tsx`, `preview-only/`, handoff `README.md`/`AGENTS.md`/`CLAUDE.md`/`INTEGRATION.md`/`DATA-FORMAT.md`
- Modify: `.gitignore`, `biome.json`, `package.json`

- [ ] **Step 1: Ignore the voter list first.** Add these lines to `.gitignore` under a `# awards` comment:
  ```
  /data/voters.json
  /supabase/seed/*.local.sql
  ```
  Then copy the handoff `data/voters.json` to `data/voters.json` (local use only, for the seed script in Task 2 and for `check-data`). Run `git check-ignore data/voters.json` and confirm it prints the path. Never `git add` this file.
- [ ] **Step 2: Copy the files** listed above, keeping paths. Binary images copy as-is.
- [ ] **Step 3: Exclude `data/` from Biome.** In `biome.json` `files.includes`, add `"!**/data"` next to the other exclusions.
- [ ] **Step 4: Remove dev tooling from `features/awards/AwardsPage.tsx`.** Remove the `withDemoNominees` and `DevToolbar` imports, the `demo` state, the `?demo=1` effect, and the `<DevToolbar …/>` render. `categories` becomes `CATEGORIES.filter((c) => !c.disabled)` (a module-level const or a `useMemo` with no deps). Keep the dev-only `?now=` override as it is.
- [ ] **Step 5: Fix the privacy leak in `features/awards/self-vote.ts`.** Remove the `import voters from "@/data/voters.json"`, the `VoterRecord` interface and `VOTER_MC_BY_DISCORD`. `resolvePlayerNames(user)` becomes: add `normalize(user.minecraftName)` if set; if the set is still empty, add `normalize(user.name)`. Update its doc comment (no mention of voters.json; say the server supplies `minecraftName`). `isSelfNominee` stays unchanged.
- [ ] **Step 6: Replace the mock in `features/awards/backend.ts`.** Keep the `AwardsBackend` interface and its doc comments. Delete the `mockBackend` import and the commented `fetch` example. Export a temporary stub (Task 4 replaces it):
  ```ts
  const NOT_CONNECTED = "Голосування ще не підключене";

  export const backend: AwardsBackend = {
  	async getCurrentUser() {
  		return null;
  	},
  	requestLogin() {},
  	async getMyVotes() {
  		return {};
  	},
  	async castVote() {
  		throw new Error(NOT_CONNECTED);
  	},
  	async clearVote() {
  		throw new Error(NOT_CONNECTED);
  	},
  };
  ```
  Update the file header comment: the UI talks to the server only through this file; the real implementation calls Server Actions in `app/actions/awards.ts`.
- [ ] **Step 7: Make `scripts/check-data.mjs` work without the voter file.** In normal mode (not `examples`), if `data/voters.json` does not exist, push a warning `voters.json not found: skipped. The voter list lives in the Supabase table awards_voters (see docs/awards.md).` and skip the voters checks. A missing `shortlist.json` is still an error. Example mode is unchanged. Add to `package.json` scripts: `"check-data": "node scripts/check-data.mjs"`.
- [ ] **Step 8: Format and lint.** Run `pnpm exec biome check --write features/awards app/awards scripts/check-data.mjs`. Then fix the remaining errors by hand:
  - `lint/suspicious/noGlobalIsNan` → `Number.isNaN`.
  - `lint/a11y/useButtonType`: a `<button>` inside `<form method="dialog">` must get `type="submit"` (it closes the dialog). Every other one gets `type="button"`.
  - `lint/a11y/useMediaCaption` on the nominee `<video>`: add a `// biome-ignore lint/a11y/useMediaCaption: nominee clips are short gameplay recordings with no captions available` comment on the element.
  - Any other finding: fix it without changing behavior or UI text; if you cannot, report it.
- [ ] **Step 9: Verify.** All must pass: `pnpm run check-data`, `pnpm run check-data -- examples`, `pnpm typecheck`, `pnpm exec biome check .`, `pnpm test`, `pnpm build`. Run `node -e` to confirm `data/shortlist.json` parses to the same object as the handoff copy (deep-equal via `JSON.stringify` of both). Run `git status` and confirm `data/voters.json` is not listed.
- [ ] **Step 10: Commit.** `feat(awards): import awards 2026 voting UI from handoff` (include `.gitignore`, `biome.json`, `package.json`, `features/`, `app/awards/`, `data/` except voters.json, `public/nominees`, `public/heads`, `scripts/check-data.mjs`).

---

### Task 2: Database schema, types, voter seed script, service-role client

**Files:**
- Create: `supabase/migrations/0003_awards.sql`, `scripts/awards-voters-seed.mjs`, `app/lib/supabase/service.ts`
- Modify: `app/lib/types/database.types.ts`, `package.json` (script + `server-only` dependency)

- [ ] **Step 1: Write the migration** `supabase/migrations/0003_awards.sql` exactly:
  ```sql
  -- Awards 2026: voter list and votes. Server-only access.
  -- RLS is on with NO policies, so anon and authenticated roles get nothing.
  -- The Next.js server reads and writes with the service-role key, which bypasses RLS.

  create table if not exists public.awards_voters (
    discord_id text primary key check (discord_id ~ '^[0-9]{17,20}$'),
    minecraft_name text
  );

  create table if not exists public.awards_votes (
    discord_id text not null references public.awards_voters (discord_id) on delete cascade,
    category_id text not null,
    nominee_id text not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (discord_id, category_id)
  );

  alter table public.awards_voters enable row level security;
  alter table public.awards_votes enable row level security;

  revoke all on public.awards_voters from anon, authenticated;
  revoke all on public.awards_votes from anon, authenticated;

  -- Vote counts for the Supabase dashboard. security_invoker keeps RLS in force.
  create or replace view public.awards_results
    with (security_invoker = true) as
    select category_id, nominee_id, count(*)::int as votes
    from public.awards_votes
    group by category_id, nominee_id;

  revoke all on public.awards_results from anon, authenticated;
  ```
- [ ] **Step 2: Add types** to `app/lib/types/database.types.ts`, following the `wiki_pages` shape:
  - `awards_voters`: Row `{ discord_id: string; minecraft_name: string | null }`; Insert `{ discord_id: string; minecraft_name?: string | null }`; Update `{ minecraft_name?: string | null }`; `Relationships: []`.
  - `awards_votes`: Row `{ discord_id: string; category_id: string; nominee_id: string; created_at: string; updated_at: string }`; Insert `{ discord_id: string; category_id: string; nominee_id: string; created_at?: string; updated_at?: string }`; Update `{ nominee_id?: string; updated_at?: string }`; `Relationships: []`.
  - `Views`: replace `Record<string, never>` with `{ awards_results: { Row: { category_id: string; nominee_id: string; votes: number }; Relationships: [] } }`.
- [ ] **Step 3: Write `scripts/awards-voters-seed.mjs`.** It reads `data/voters.json` (path relative to the script, like `check-data.mjs`), and writes `supabase/seed/awards_voters.local.sql` (create the folder if needed). Behavior:
  - Exit with code 1 and a clear message if the file is missing or `voters` is not an array.
  - Each `discordId` must be a string matching `/^\d{17,20}$/`; otherwise exit 1 naming the bad entry. Duplicate `discordId` → exit 1.
  - `minecraftName` is optional; trim it; empty → `null`. Escape `'` as `''`.
  - Output: a header comment (`-- Generated by scripts/awards-voters-seed.mjs. Do not commit. Run in the Supabase SQL editor.`), then one statement:
    `insert into public.awards_voters (discord_id, minecraft_name) values ('…', '…'), … on conflict (discord_id) do update set minecraft_name = excluded.minecraft_name;`
  - It never deletes rows. Print the output path and the voter count.
  Add to `package.json` scripts: `"awards:seed-voters": "node scripts/awards-voters-seed.mjs"`. Run it once to confirm it produces 53 rows and that `git status` does not list the output file.
- [ ] **Step 4: Add the `server-only` package:** `pnpm add server-only`.
- [ ] **Step 5: Write `app/lib/supabase/service.ts`:**
  ```ts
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
  ```
- [ ] **Step 6: Verify** `pnpm typecheck`, `pnpm exec biome check .`, `pnpm test`, `pnpm build`.
- [ ] **Step 7: Commit** `feat(awards): add votes schema, voter seed script and service client`.

---

### Task 3: Pure rule helpers (TDD)

**Files:**
- Create: `app/lib/awards/vote-rules.ts`, `app/lib/awards/tally.ts`, `app/auth/discord.ts`, `app/auth/safe-next.ts`
- Create tests: `app/lib/awards/__tests__/vote-rules.test.ts`, `app/lib/awards/__tests__/tally.test.ts`, `app/auth/__tests__/discord.test.ts`, `app/auth/__tests__/safe-next.test.ts`
- Modify: `app/auth/index.ts` (re-export `getDiscordId`, `safeNextPath`)

None of these files may import `server-only`, Supabase clients, or `next/*`. Use TDD: write each test file, run it and see it fail, then implement.

- [ ] **Step 1: `app/lib/awards/vote-rules.ts`.** Interface:
  ```ts
  import { isSelfNominee } from "@/features/awards/self-vote";
  import type { Category, VotingPhase } from "@/features/awards/types";

  export const VOTE_ERRORS = {
  	notLoggedIn: "Потрібно увійти",
  	notVoter: "Тебе немає в списку виборців",
  	notStarted: "Голосування ще не почалося",
  	ended: "Голосування завершено",
  	categoryClosed: "Ця номінація закрита для голосування",
  	unknownNominee: "Такого номінанта немає в цій номінації",
  	selfVote: "Не можна голосувати за себе",
  	saveFailed: "Не вдалося зберегти голос. Спробуй ще раз.",
  } as const;

  export interface Voter {
  	discordId: string;
  	minecraftName: string | null;
  }

  export type RuleResult = { ok: true } | { ok: false; error: string };

  export function checkVote(input: {
  	categoryId: string;
  	nomineeId: string;
  	voter: Voter | null; // null = not in awards_voters
  	phase: VotingPhase;
  	categories: Category[];
  }): RuleResult;

  export function checkClear(input: {
  	categoryId: string;
  	voter: Voter | null;
  	phase: VotingPhase;
  	categories: Category[];
  }): RuleResult;
  ```
  Order of checks is the Global Constraints rules 2–6 (rule 1 is the caller's job). `checkClear` runs rules 2–4 only. For the self-vote check call `isSelfNominee(category, nominee, { id: voter.discordId, name: voter.minecraftName ?? "", minecraftName: voter.minecraftName ?? undefined })` — a voter with no Minecraft name is never treated as a self-vote.
  Tests (build small `Category` fixtures in the test; one `buildings` category with a nominee authored by `["Steve", "Alex"]`, one `players` category with nominee name `"Steve"`, one `upcoming`, one `closed`, one `disabled: true` open category). Cases:
  - valid vote, phase `"open"` → `{ ok: true }`
  - voter `null` → `notVoter`
  - phase `"before"` → `notStarted`; phase `"after"` → `ended`
  - unknown category id → `categoryClosed`; `upcoming` → `categoryClosed`; `closed` → `categoryClosed`; `disabled` → `categoryClosed`
  - nominee id from a different category → `unknownNominee`
  - voter `minecraftName: "steve"` voting for the building authored by `"Steve"` → `selfVote`; for player nominee `"Steve"` → `selfVote` (case-insensitive)
  - voter with `minecraftName: null` voting for `"Steve"` → `{ ok: true }`
  - `checkClear`: ok when open; `notVoter`, `notStarted`, `ended`, `categoryClosed` as above
  - order: voter `null` AND phase `"before"` → `notVoter`
- [ ] **Step 2: `app/lib/awards/tally.ts`.**
  ```ts
  import type { Category } from "@/features/awards/types";

  export interface NomineeTally { id: string; name: string; votes: number }
  export interface CategoryTally {
  	id: string;
  	title: string;
  	icon: string;
  	totalVotes: number;
  	nominees: NomineeTally[]; // every nominee of the category, sorted by votes desc, then name asc (localeCompare "uk")
  	unknown: { nomineeId: string; votes: number }[]; // votes for nominee ids not in the shortlist any more
  }

  export function tallyVotes(
  	rows: { category_id: string; nominee_id: string }[],
  	categories: Category[],
  ): CategoryTally[];
  ```
  Include only categories that are not `disabled` and have at least one nominee, in `categories` order. Nominees with no votes appear with `votes: 0`. `totalVotes` counts known and unknown votes. Rows for category ids not in the returned list are ignored. Tests: counting and sorting, zero-vote nominees present, tie broken by name, unknown nominee id goes to `unknown` and counts in `totalVotes`, disabled and empty categories excluded, rows for unknown categories ignored.
- [ ] **Step 3: `app/auth/discord.ts`.**
  ```ts
  import type { User } from "@supabase/supabase-js";

  const DISCORD_ID = /^\d{17,20}$/;

  /**
   * The Discord user ID from the user's Discord identity. Never reads user_metadata,
   * which the user can edit through supabase.auth.updateUser.
   */
  export function getDiscordId(user: Pick<User, "identities">): string | null;
  ```
  Find the identity with `provider === "discord"`. Candidates in order: `identity_data?.provider_id`, `identity_data?.sub`, `identity.id`. Return the first candidate that is a string matching `DISCORD_ID`; otherwise `null`. Tests: `identities` undefined → null; empty array → null; only a non-discord identity → null; discord identity with `identity_data.provider_id` → that id; with only `sub` → sub; with only `identity.id` → id; non-numeric values → null; a user object whose `user_metadata.provider_id` is set but has no discord identity → null (cast the fixture through `unknown` to add `user_metadata`).
- [ ] **Step 4: `app/auth/safe-next.ts`.**
  ```ts
  /** Returns `value` if it is a same-site relative path, else `fallback`. Blocks open redirects. */
  export function safeNextPath(value: unknown, fallback = "/profile"): string;
  ```
  Accept only a string that starts with `/`, does not start with `//` or `/\`, contains no `\` and no control characters (code < 32 or 127), has length ≤ 200, and for which `new URL(value, "http://n.invalid").origin === "http://n.invalid"`. Tests: `"/awards"` → `"/awards"`; `"/awards?x=1#y"` kept; `undefined`, `null`, `42`, `""` → fallback; `"awards"` → fallback; `"//evil.com"` → fallback; `"/\\evil.com"` → fallback; `"https://evil.com"` → fallback; `"@evil.com"` → fallback; `"/a\nb"` → fallback; custom fallback is used.
- [ ] **Step 5:** Re-export `getDiscordId` and `safeNextPath` from `app/auth/index.ts`. Note: `app/auth/index.ts` also exports `helpers.ts`, which imports server code; the pure modules must not import from the barrel themselves.
- [ ] **Step 6: Verify** `pnpm test` (all green, output pristine), `pnpm typecheck`, `pnpm exec biome check .`.
- [ ] **Step 7: Commit** `feat(awards): add vote rules, tally and auth helpers`.

---

### Task 4: Connect login, session and votes

**Files:**
- Create: `app/lib/data/awards.ts`, `app/lib/awards/session.ts`, `app/actions/awards.ts`, `app/actions/__tests__/awards.test.ts`
- Modify: `app/login/actions.ts`, `app/auth/callback/route.ts`, `features/awards/backend.ts`, `app/awards/page.tsx`

- [ ] **Step 1: DAL `app/lib/data/awards.ts`** (`import "server-only"` first). Every function takes a `SupabaseClient<Database>` as its first argument (same pattern as `app/lib/data/wiki.ts`) and throws `AppError` (from `app/lib/errors.ts`, with `cause`) on a Supabase error:
  - `findVoter(client, discordId): Promise<Voter | null>` — `awards_voters`, `.maybeSingle()`; maps to `{ discordId, minecraftName }` (`Voter` from `app/lib/awards/vote-rules.ts`).
  - `countVoters(client): Promise<number>` — `select("discord_id", { count: "exact", head: true })`.
  - `getVotesFor(client, discordId): Promise<MyVotes>` — `{ [category_id]: nominee_id }`.
  - `saveVote(client, discordId, categoryId, nomineeId): Promise<void>` — `upsert({ discord_id, category_id, nominee_id, updated_at: new Date().toISOString() }, { onConflict: "discord_id,category_id" })`.
  - `deleteVote(client, discordId, categoryId): Promise<void>`.
  - `getAllVotes(client): Promise<{ discord_id: string; category_id: string; nominee_id: string }[]>`.
- [ ] **Step 2: Session helper `app/lib/awards/session.ts`** (`import "server-only"` first):
  ```ts
  export interface AwardsViewer {
  	user: AwardsUser; // sent to the client
  	discordId: string | null;
  	voter: Voter | null; // null = not in awards_voters, or lookup failed
  }
  export async function getAwardsViewer(): Promise<AwardsViewer | null>;
  ```
  Call `getUser()` from `app/auth/helpers.ts`; `null` → return `null`. `discordId = getDiscordId(user)`. If `discordId` and `createServiceClient()` are both non-null, `voter = await findVoter(...)`; on a thrown error, `console.error` and use `null`. Build `user`: `{ id: discordId ?? user.id, name: user.name, minecraftName: voter?.minecraftName ?? undefined, avatarUrl: <string user.user_metadata?.avatar_url or undefined> }`. Only this one user's data leaves the server.
- [ ] **Step 3: Server Actions `app/actions/awards.ts`** (`"use server"`):
  ```ts
  export type AwardsActionResult = { ok: true } | { ok: false; error: string };
  export async function getAwardsUserAction(): Promise<AwardsUser | null>;
  export async function getMyVotesAction(): Promise<MyVotes>;
  export async function castVoteAction(categoryId: unknown, nomineeId: unknown): Promise<AwardsActionResult>;
  export async function clearVoteAction(categoryId: unknown): Promise<AwardsActionResult>;
  ```
  - Parse inputs with zod: string, trimmed length 1–100. Invalid `categoryId` → `categoryClosed`; invalid `nomineeId` → `unknownNominee`.
  - `castVoteAction`: `viewer = await getAwardsViewer()`; `null` → `notLoggedIn`. `client = createServiceClient()`; `null` → `console.error` + `saveFailed`. If `viewer.discordId` is `null` → `notVoter`. Re-read the voter with `findVoter(client, viewer.discordId)` (do not trust a cached value). `checkVote({ …, phase: votingPhase(new Date()), categories: CATEGORIES })`; not ok → return it. `saveVote(client, viewer.discordId, …)`. Any thrown error → `console.error` + `saveFailed`. The Discord ID always comes from the session, never from the input.
  - `clearVoteAction`: same flow with `checkClear` and `deleteVote`.
  - `getMyVotesAction`: not logged in, no Discord ID, no client, or not a voter → `{}`. Otherwise `getVotesFor`. Let DB errors throw (the UI shows its own text).
  - `getAwardsUserAction`: `(await getAwardsViewer())?.user ?? null`.
- [ ] **Step 4: Tests `app/actions/__tests__/awards.test.ts`.** Mock `server-only` (`vi.mock("server-only", () => ({}))`), `@/app/lib/awards/session`, `@/app/lib/supabase/service`, `@/app/lib/data/awards`, and `@/features/awards/data` (keep the real `CATEGORIES` via `vi.importActual`, mock `votingPhase` to return `"open"` by default). Use a real open category and nominee id from `data/shortlist.json` for the happy path. Cases for `castVoteAction`: not logged in → `notLoggedIn`; no service client → `saveFailed`; `discordId` null → `notVoter`; `findVoter` → null → `notVoter`; phase `"before"` → `notStarted`; success → `{ ok: true }` and `saveVote` called with the session Discord ID; `saveVote` throws → `saveFailed` (silence and assert `console.error` with `vi.spyOn`); non-string input → `categoryClosed`. One success and one `notVoter` case for `clearVoteAction`. `getMyVotesAction` returns `{}` when not logged in.
- [ ] **Step 5: Login with a return path.** In `app/login/actions.ts`:
  - Extract the shared OAuth call into a non-exported `async function discordAuthUrl(): Promise<string | null>` (same `signInWithOAuth` options as now; logs and returns `null` on error).
  - `signInWithDiscord` (form action) keeps its current behavior.
  - Add `export const signInWithDiscordTo = async (next: string): Promise<string | null>`: set cookie `auth_next` to `safeNextPath(next, "/profile")` via `cookies()` from `next/headers` (`httpOnly: true`, `sameSite: "lax"`, `secure: process.env.NODE_ENV === "production"`, `path: "/"`, `maxAge: 600`), then return `discordAuthUrl()`. It returns the URL; it does not redirect (the client navigates). A cookie is used, not a `?next=` on `redirectTo`, so the Supabase redirect allow-list needs no change.
  In `app/auth/callback/route.ts`: read `auth_next` from `cookies()`. `next = safeNextPath(searchParams.get("next") ?? cookieValue, "/profile")` — this also closes the existing open redirect through `?next=`. Delete the `auth_next` cookie (on the success and the error path). Keep the rest of the redirect logic.
- [ ] **Step 6: Real `features/awards/backend.ts`.** Replace the Task 1 stub:
  - `getCurrentUser` → `getAwardsUserAction()`.
  - `requestLogin` → `void signInWithDiscordTo("/awards").then((url) => { window.location.href = url ?? "/login"; })`.
  - `getMyVotes` → `getMyVotesAction()`.
  - `castVote` / `clearVote` → call the action; `if (!result.ok) throw new Error(result.error)`.
  Keep the `AwardsBackend` interface unchanged. Delete the `NOT_CONNECTED` stub.
- [ ] **Step 7: `app/awards/page.tsx`** becomes an `async` Server Component: `const viewer = await getAwardsViewer(); return <AwardsPage initialUser={viewer?.user ?? null} />;`. Keep the metadata. Replace the INTEGRATION comment with one line saying the session is resolved on the server.
- [ ] **Step 8: Verify.** `pnpm test`, `pnpm typecheck`, `pnpm exec biome check .`, `pnpm build`. Confirm no client chunk contains voter data: after the build, run `grep -rl "minecraftName" .next/static` and check that no hit contains a Discord ID from `data/voters.json` (pick 3 IDs and `grep -r` for each in `.next/static`; expect no output).
- [ ] **Step 9: Commit** `feat(awards): connect voting to Discord login and Supabase`.

---

### Task 5: Results page, home banner, docs

**Files:**
- Create: `app/awards/results/page.tsx`, `docs/awards.md`
- Modify: `app/components/social-buttons/social-buttons.tsx`, `CLAUDE.md`, `.env.example`

- [ ] **Step 1: `app/awards/results/page.tsx`.** Async Server Component. First line of the body: `await requireRole(UserRole.ADMIN, UserRole.MODERATOR)`. Metadata: `title: "Результати — Нагороди но бубс 2026"`, `robots: { index: false, follow: false }`. `createServiceClient()`; if `null`, render a short error card `Немає ключа SUPABASE_SERVICE_ROLE_KEY — результати недоступні`. Otherwise load `getAllVotes` and `countVoters` in parallel, compute `tallyVotes(rows, CATEGORIES)` and the number of distinct `discord_id` values. Render with daisyUI in the site style (`font-minecraft`, `max-w-5xl mx-auto px-4 py-10`):
  - heading `Результати голосування`, a line `Проголосували: {distinct} з {voterCount} виборців`, and a link back to `/awards`.
  - one `card bg-base-100` per category: `{icon} {title}`, `Голосів: {totalVotes}`, then a list of nominees: name, a daisyUI `progress` bar (value = votes, max = the category's top count or 1), the vote count, and the percentage of `totalVotes` (0 when there are no votes). Mark the leader(s) with `🏆` only when they have > 0 votes.
  - if `unknown` is not empty, a small muted line listing `nomineeId: votes`.
  Load errors propagate to the route's error boundary.
- [ ] **Step 2: Home banner.** In `app/components/social-buttons/social-buttons.tsx`, import `AwardsBanner` from `@/features/awards/AwardsBanner` and render `<AwardsBanner />` as the last child of the outer `flex justify-center gap-4 mx-auto mt-4 flex-wrap` div, after the Discord/Telegram div. Do not restyle it.
- [ ] **Step 3: `docs/awards.md`** — a runbook in ASD-STE100 style (short sentences, imperative, one instruction per step). Sections: what the feature is (paths: `features/awards/`, `data/shortlist.json`, `app/awards/`, `app/actions/awards.ts`, `app/lib/awards/`, `app/lib/data/awards.ts`, migration `0003_awards.sql`); one-time setup (apply `supabase/migrations/0003_awards.sql` in the Supabase SQL editor; put `voters.json` in `data/`; run `pnpm run awards:seed-voters`; run the generated `supabase/seed/awards_voters.local.sql` in the SQL editor; do not commit either file; confirm `SUPABASE_SERVICE_ROLE_KEY` is in the server `.env`); change the voter list (edit `data/voters.json`, re-run the seed — it adds and updates, it never deletes; to remove a voter, delete the row in Supabase, which also deletes their votes); update nominees (replace `data/shortlist.json`, run `pnpm run check-data`, rebuild and redeploy — the file is read at build time; never rename category or nominee ids after voting opens); voting window and server rules (list them); results (`/awards/results` for admin and moderator, or the `awards_results` view); local testing (`?now=` works only in dev and only changes the UI; the server always uses its own clock).
- [ ] **Step 4: `CLAUDE.md`.** Add a section `### Awards 2026 (/awards)` under Architecture with 6–10 lines: code lives in root `features/awards/` and `data/` (an exception to "everything under app/", kept to match the handoff); the backend seam `features/awards/backend.ts` → `app/actions/awards.ts`; voters in Supabase `awards_voters`, never in git; votes in `awards_votes`, service-role only; Discord ID from `user.identities`, never `user_metadata`; `pnpm run check-data` and `pnpm run awards:seed-voters`; pointer to `docs/awards.md`. In the Commands list add `check-data` and `awards:seed-voters`. In the Environment paragraph, say that `SUPABASE_SERVICE_ROLE_KEY` is now also used for awards votes. Do not rewrite other sections.
- [ ] **Step 5: `.env.example`.** Change the comment above `SUPABASE_SERVICE_ROLE_KEY` to: `# Server-only (Telegram news sync, awards votes); never expose to the client`.
- [ ] **Step 6: Verify** `pnpm typecheck`, `pnpm exec biome check .`, `pnpm test`, `pnpm build`.
- [ ] **Step 7: Commit** `feat(awards): add results page, home banner and docs`.
