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

## One-time setup

1. Open the Supabase SQL editor.
2. Run `supabase/migrations/0003_awards.sql`.
3. Put `voters.json` in the `data/` folder.
4. Run `pnpm run awards:seed-voters`.
5. Open the generated file `supabase/seed/awards_voters.local.sql`.
6. Run that file in the Supabase SQL editor.
7. Do not commit `data/voters.json`. Do not commit the generated SQL file.
8. Make sure `SUPABASE_SERVICE_ROLE_KEY` is in the `.env` file on the server.

## Change the voter list

1. Edit `data/voters.json`.
2. Run `pnpm run check-data`.
3. Run `pnpm run awards:seed-voters`.
4. Run the generated SQL file in the Supabase SQL editor.

The seed adds and updates voters. It never deletes voters.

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

The server checks every vote. It uses its own clock. A vote is rejected in these cases:

- The user is not signed in.
- The Discord ID is not in `awards_voters`.
- The voting window has not started.
- The voting window has ended.
- The category is disabled or its status is not `open`.
- The nominee is not in the category.
- The voter is the nominee or an author of the nominee.

The window comes from `voting.opens` and `voting.closes` in `data/shortlist.json`. The `status` field of a category can close a category early.

## Results

Admin and moderator users open `/awards/results`. The page shows the votes for each category and the number of voters who voted.

You can also query the `awards_results` view in the Supabase SQL editor.

The results page needs `SUPABASE_SERVICE_ROLE_KEY`. Without it, the page shows an error message.

## Local testing

Add `?now=<date>` to the `/awards` URL. This works only in development. It changes only the UI. The server always uses its own clock, so the server can still reject a vote.
