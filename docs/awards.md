# Awards 2026 runbook

## What the feature is

The Awards 2026 feature is a voting page at `/awards`. Only listed Discord users can vote.

Paths:

- `features/awards/` holds the UI and the nominee logic.
- `data/shortlist.json` holds the nominees and the voting window.
- `app/awards/` holds the routes `/awards` and `/awards/results`.
- `app/actions/awards.ts` holds the Server Actions that save votes.
- `app/lib/awards/` holds the vote rules, the tally and the session helpers.
- `app/lib/data/awards.ts` holds the database access.
- `supabase/migrations/0003_awards.sql` creates the tables and the `awards_results` view.

## Release checklist

Voting opens on 2026-12-07 at 00:00 Kyiv time. Finish all steps before that time.

1. Do not commit `data/voters.json`. Do not commit the generated SQL file. Both files are git-ignored.
2. Open the Supabase SQL editor.
3. Run `supabase/migrations/0003_awards.sql`. The view uses `security_invoker`. This needs Postgres 15 or later. Supabase projects run Postgres 15 or later.
4. Put `voters.json` in the `data/` folder.
5. Run `pnpm run awards:seed-voters`.
6. Open the generated file `supabase/seed/awards_voters.local.sql`.
7. Run that file in the Supabase SQL editor.
8. Run `select count(*) from public.awards_voters;`. Make sure the result is 53.
9. Make sure `SUPABASE_SERVICE_ROLE_KEY` is in the `.env` file on the server.
10. Run `pnpm run dev` with a local `.env` that points to the production Supabase project. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000` in it. Otherwise the Discord login returns to the production site, not to your local server. Supabase Auth must allow `http://localhost:3000/auth/callback` as a redirect URL.
11. In your local `data/shortlist.json`, set `voting.opens` to a time in the past. Do not commit this change.
12. Log in with a listed Discord account.
13. Vote, change the vote, and clear the vote.
14. Try to vote for your own nominee. Make sure you see «Не можна голосувати за себе».
15. Log in with a Discord account that is not on the list. Make sure you see «Тебе немає в списку виборців».
16. Look at the rows in `awards_votes`.
17. Open the page `/awards/results`. This page needs the admin or moderator role.
18. Delete the test votes: `delete from public.awards_votes;`.
19. Revert the file: `git checkout data/shortlist.json`.
20. Merge the branch to `main`. The deploy workflow then deploys it.
21. After the deploy, open `/awards` on production and log in.
22. Make sure the page shows you as logged in. Make sure the vote counter starts at 0.

Do steps 1 to 9 before the merge in step 20. Until the tables and the voter list exist, every vote fails with «Не вдалося зберегти голос. Спробуй ще раз.»

## Change the voter list

1. Edit `data/voters.json`.
2. Run `pnpm run check-data`.
3. Run `pnpm run awards:seed-voters`.
4. Run the generated SQL file in the Supabase SQL editor.

The seed adds and updates voters. It never deletes voters. It does not change existing votes.

To remove a voter, delete the row in the `awards_voters` table in Supabase. This also deletes the votes of that voter.

## voters.json format

The file has `version` and a `voters` list. Each voter has these fields:

- `discordId` is required. It is the Discord user ID, 17 to 20 digits, written as text in quotes.
- `minecraftName` is recommended. The server uses it to block votes for yourself. The match is not case-sensitive.

## Update the nominees

1. Replace `data/shortlist.json`.
2. Run `pnpm run check-data`.
3. Rebuild and redeploy the site.

The site reads the file at build time. A change does not show before a rebuild.

Never rename a category id or a nominee id after voting opens. Votes use these ids.

## shortlist.json format

The file has `version`, `voting` and `categories`.

`voting` is optional. It has two fields:

- `opens` is a date and time with an offset, for example `2026-12-07T00:00:00+02:00`.
- `closes` has the same format.

`categories` is an object. Each key is a fixed category id. A category that is not in the file shows as "coming soon". A category has these fields:

- `status` is optional. The values are `upcoming` (default), `open` and `closed`.
- `disabled` is optional. The default is `false`. The value `true` hides the category.
- `nominees` is optional. It is a list. Each category has its own list.

A nominee has these fields:

- `id` is required. Use lowercase latin letters, digits and `-`. It must be unique in its category.
- `name` is required. It is the building name or the Minecraft nickname.
- `authors` is optional. It is a list of builder nicknames.
- `coords` is optional. It is free text.
- `description` is optional. Use one or two sentences.
- `image` is optional. It is an `https://` URL or a path like `/nominees/name.webp`.
- `images` is optional. It is a list of image URLs. The first image is the main preview.
- `videos` is optional. It is a list of `https://` links to `.mp4` files. If a nominee has a video, the page shows only the video.
- `stats` is optional. It is for player nominees: `{ "hours": 283, "mined": 94000, "placed": 60000 }`.

Use UTF-8 for the file.

## Voting window and server rules

The server checks every vote. It uses its own clock. The server rejects a vote when one of these rules fails:

1. The user is logged in.
2. The Discord ID of the user is in `awards_voters`.
3. The server clock is inside the voting window. The window is `2026-12-07T00:00:00+02:00` to `2026-12-14T23:59:59+02:00`. It comes from `voting.opens` and `voting.closes` in `data/shortlist.json`.
4. The category exists, its `status` is `"open"`, and it is not `disabled`.
5. The nominee id is in that category.
6. The vote is not a self-vote. The server compares the `minecraft_name` of the voter with the `authors` of the nominee. In player categories, it also compares it with the nominee `name`. The comparison is not case-sensitive.
7. The voter has one vote for each category. A new vote replaces the old vote.

To clear a vote, the server applies rules 1 to 4.

## Results

Admin and moderator users open `/awards/results`. The page shows the votes for each category and the number of distinct voters who have voted.

You can also query the `awards_results` view. Only the service role can read this view. Use the Supabase dashboard or the SQL editor. The anon key cannot read it.

The results page needs `SUPABASE_SERVICE_ROLE_KEY`. Without it, the page shows an error message.

## Local testing

Add `?now=<date>` to the URL to preview the page at another time. The date is an ISO date with an offset. Write the `+` as `%2B`. Example: `/awards?now=2026-12-10T12:00:00%2B02:00`.

This works only when `NODE_ENV` is not `production`. This is the case in `pnpm run dev`.

This also works on the home page (`/`). The `AwardsBanner` reads the same parameter.

The parameter changes only the UI. The server always uses its own clock. The server still rejects votes outside the real voting window.
