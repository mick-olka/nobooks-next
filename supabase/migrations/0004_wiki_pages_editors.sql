-- Settlement owners: Minecraft nicknames allowed to edit one region page.
--
-- RLS stays admin/moderator-only for writes. An owner's save goes through a
-- Server Action that checks the signed-in player's linked nickname (from the
-- game API) against this list, then writes title and content only, using the
-- service-role client. Database rules can't see the game account link, so the
-- check can't live in RLS.
alter table public.wiki_pages
  add column if not exists editors text[] not null default '{}';
